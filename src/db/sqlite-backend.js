import path from 'node:path';
import { mkdirSync, existsSync, renameSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Worker } from 'node:worker_threads';
import { DatabaseSync } from 'node:sqlite';
import { createHash } from 'node:crypto';
import * as config from '../state/config.js';
import * as broker from '../state/bg-task-broker.js';
import { inClause, excludePrefixClauses, includePrefixClauses } from './sql-clauses.js';
import { toCamelot, camelotCompat, CAMELOT_TO_KEYS } from '../util/camelot.js';
import { albumFolderPath } from '../util/album-dir.js';
import { normRoot, parentVpathOf, rootVpathOf } from '../util/vpath.js';
import { computeFileHash } from '../util/file-hash.js';
import { resolvePathWithinRoot } from '../util/path-security.js';

const _workerPath = path.join(path.dirname(fileURLToPath(import.meta.url)), '../util/artist-rebuild-worker.mjs');

// ── Subsonic ID helpers ───────────────────────────────────────────────────────
// Artist ID = MD5(normalised artist name).slice(0,16)
// Album ID  = MD5(normalised "artist|||album").slice(0,16)
// 16 hex chars = 64 bits — collision-free for any practical library size.
function _makeArtistId(artist) {
  return createHash('md5').update((artist || '').toLowerCase().trim()).digest('hex').slice(0, 16); // NOSONAR: MD5 used as DB identity key, not for security
}
function _makeAlbumId(artist, album) {
  return createHash('md5') // NOSONAR: MD5 used as DB identity key, not for security
    .update(`${(artist || '').toLowerCase().trim()}|||${(album || '').toLowerCase().trim()}`)
    .digest('hex').slice(0, 16);
}

// ── Folder-based album grouping ───────────────────────────────────────────────
// An album is a *directory*, not a tag combination: every track in the same
// folder belongs to the same album — exactly how the user organises the library
// and how the web ALBUMS view groups (src/api/albums-browse.js). This makes a
// folder of 150 loose tracks (e.g. "Complete Top 40 Van 1971") ONE album, and
// makes Various-Artists compilations group correctly instead of splitting one
// album-per-track-artist over the Subsonic API.
//
// A trailing disc folder (CD1, Disc 2, …) collapses into the album above it so
// multi-disc albums stay together. Files that sit directly in a vpath root (no
// folder of their own) fall back to tag-based identity.
//
// The disc-folder rule lives in src/util/album-dir.js, shared with albums-browse.js.
// Folder-based album_id: the file's album directory identifies the album. Loose
// root files (no folder) fall back to the tag-based scheme.
function _albumIdFor(vpath, filepath, artist, album) {
  const dir = albumFolderPath(filepath);
  if (dir) {
    return createHash('md5') // NOSONAR: MD5 used as DB identity key, not for security
      .update(`dir|||${vpath}|||${dir}`)
      .digest('hex').slice(0, 16);
  }
  return _makeAlbumId(artist, album);
}

// Display name for a folder-based album = the album directory's last segment
// (the folder the user sees), matching the web ALBUMS view. Resolved from a
// representative file per album_id and cached — the (album_id → folder) mapping
// is immutable (a moved file gets a new album_id). Null for tag-based/root
// albums, where callers fall back to the album tag.
const _albumNameCache = new Map();
let _albumNameStmt = null;
export function albumFolderName(albumId) {
  if (!albumId) return null;
  if (_albumNameCache.has(albumId)) return _albumNameCache.get(albumId);
  let name = null;
  try {
    if (!_albumNameStmt) _albumNameStmt = db.prepare('SELECT filepath FROM files WHERE album_id = ? LIMIT 1');
    const row = _albumNameStmt.get(albumId);
    const dir = row ? albumFolderPath(row.filepath) : null;
    if (dir) name = dir.slice(dir.lastIndexOf('/') + 1) || null;
  } catch { /* fall back to tag name */ }
  _albumNameCache.set(albumId, name);
  return name;
}

let db;
let _dbPath = null;
const _s = {}; // cached prepared statements — populated in init(), reused on every call
// Dynamic statement cache: keyed by SQL string. Covers search queries whose SQL
// varies by vpath count. On a typical server the vpath set is stable, so the
// cache always hits after the first search — saves sqlite3_prepare_v2 overhead
// on every keystroke (6 queries × every search request).
const _stmtCache = new Map();
function _prepare(sql) {
  let s = _stmtCache.get(sql);
  if (!s) { s = db.prepare(sql); _stmtCache.set(sql, s); }
  return s;
}

/** Expose raw DatabaseSync instance for modules (like DLNA) that need custom queries. */
export function getDB() { return db; }

export function init(dbDirectory) {
  mkdirSync(dbDirectory, { recursive: true });

  // Migration: rename legacy mstream.sqlite → velvet.sqlite on first run after upgrade
  const legacyPath = path.join(dbDirectory, 'mstream.sqlite');
  const newPath    = path.join(dbDirectory, 'velvet.sqlite');
  if (existsSync(legacyPath) && !existsSync(newPath)) {
    renameSync(legacyPath, newPath);
    // Also rename WAL/SHM sidecar files if present
    for (const suffix of ['-wal', '-shm']) {
      const legacySide = legacyPath + suffix;
      if (existsSync(legacySide)) renameSync(legacySide, newPath + suffix);
    }
  }

  const dbPath = path.join(dbDirectory, 'velvet.sqlite');
  _dbPath = dbPath;
  db = new DatabaseSync(dbPath);
  // SQLite's built-in lower()/upper() only case-fold ASCII — any other codepoint (ø/Ø,
  // and every other non-ASCII letter) passes through unchanged. An artist stored with an
  // uppercase accented letter (e.g. "BLØF") then never matches a query built by
  // lowercasing the same string in JS ("bløf"): lower('BLØF') stays 'blØf', not 'bløf'.
  // Every artist_clean lookup in this file compares via lower(...)=lower(?), so this
  // silently 404'd admin artist-image lookups for any such artist. Register real
  // Unicode-aware versions under the SAME names so every existing and future lower()/
  // upper() call in this file is correct with no call-site changes; ASCII behaviour is
  // unchanged (confirmed: lower('HELLO') still 'hello').
  db.function('lower', { deterministic: true }, s => (s == null ? null : String(s).toLowerCase()));
  db.function('upper', { deterministic: true }, s => (s == null ? null : String(s).toUpperCase()));
  // Reset folder-name cache + its prepared statement (bound to the old db handle).
  _albumNameCache.clear();
  _albumNameStmt = null;
  db.exec('PRAGMA journal_mode=WAL');
  // NORMAL skips per-write fsync (safe with WAL); prevents 50-200ms event-loop
  // stalls on slow storage (SD card, HDD) that would interrupt audio streaming.
  db.exec('PRAGMA synchronous = NORMAL');
  // Wait up to 30 s for write locks before throwing "database is locked".
  // Needed when the acoustid worker thread also writes to the same DB.
  db.exec('PRAGMA busy_timeout = 30000');
  // Raise auto-checkpoint threshold so SQLite never triggers a blocking
  // checkpoint while a song is streaming. The WAL is checkpointed and removed
  // when the DB is closed on SIGTERM/SIGINT (src/state/shutdown.js).
  db.exec('PRAGMA wal_autocheckpoint(10000)');
  // 32 MB page cache — default 2 MB is far too small for a 123K-song library;
  // keeps frequently-used B-tree pages (indexes, hot rows) in RAM.
  db.exec('PRAGMA cache_size = -32000');
  // Keep sort/temp B-trees in memory instead of spilling to disk.
  db.exec('PRAGMA temp_store = MEMORY');
  // Memory-mapped I/O (128 MB): reads map pages directly from the OS page cache
  // without an extra kernel→user memcpy. Especially useful on Docker bind mounts
  // and systems with multiple music roots where random page reads are frequent.
  db.exec('PRAGMA mmap_size = 134217728');
  // Migrate to 8 KB pages if still on the SQLite default 4 KB.
  // Larger pages = shallower B-trees = fewer reads per query on a 167 MB+ DB.
  // IMPORTANT: page_size cannot be changed while journal_mode=WAL is active.
  // We must temporarily switch to DELETE journal mode, VACUUM, then restore WAL.
  // Runs once on first boot after this change (~3–5 s for 167 MB); skipped on
  // all subsequent boots because page_size is already 8192.
  const currentPageSize = db.prepare('PRAGMA page_size').get().page_size;
  if (currentPageSize !== 8192) {
    db.exec('PRAGMA wal_checkpoint(TRUNCATE)');  // flush WAL before switching modes
    db.exec('PRAGMA journal_mode = DELETE');     // WAL must be off for page_size change
    db.exec('PRAGMA page_size = 8192');
    db.exec('VACUUM');                           // rebuilds file with new page size
    db.exec('PRAGMA journal_mode = WAL');        // restore WAL
    _stmtCache.clear();                          // invalidate any pre-migration stmts
  }

  db.exec(`
    CREATE TABLE IF NOT EXISTS files (
      title TEXT, artist TEXT, year INTEGER, album TEXT,
      filepath TEXT NOT NULL, format TEXT, track INTEGER, trackOf INTEGER, disk INTEGER,
      modified REAL, hash TEXT, audio_hash TEXT, aaFile TEXT, vpath TEXT NOT NULL,
      ts INTEGER, sID TEXT, replaygainTrackDb REAL, genre TEXT, cuepoints TEXT,
      duration REAL, artist_id TEXT, album_id TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_files_filepath_vpath ON files(filepath, vpath);
    CREATE INDEX IF NOT EXISTS idx_files_vpath ON files(vpath);
    CREATE INDEX IF NOT EXISTS idx_files_hash ON files(hash);
    CREATE INDEX IF NOT EXISTS idx_files_ts ON files(ts);
    CREATE INDEX IF NOT EXISTS idx_files_vpath_ts ON files(vpath, ts DESC);
    CREATE INDEX IF NOT EXISTS idx_files_year ON files(year);
    CREATE INDEX IF NOT EXISTS idx_files_vpath_year ON files(vpath, year);
    CREATE INDEX IF NOT EXISTS idx_files_genre ON files(genre);
    CREATE INDEX IF NOT EXISTS idx_files_album ON files(album);
    CREATE INDEX IF NOT EXISTS idx_files_artist ON files(artist);
    CREATE INDEX IF NOT EXISTS idx_files_full_path ON files(vpath || '/' || filepath);

    CREATE TABLE IF NOT EXISTS user_metadata (
      hash TEXT NOT NULL, user TEXT NOT NULL,
      rating INTEGER, pc INTEGER DEFAULT 0, lp INTEGER, starred INTEGER DEFAULT 0,
      UNIQUE(hash, user)
    );
    CREATE INDEX IF NOT EXISTS idx_um_user ON user_metadata(user);

    CREATE TABLE IF NOT EXISTS playlists (
      name TEXT NOT NULL, filepath TEXT,
      user TEXT NOT NULL, live INTEGER DEFAULT 0
    );
    CREATE INDEX IF NOT EXISTS idx_pl_user_name ON playlists(user, name);
  `);
  // Silent migration: add sort_order column if it doesn't exist yet
  try { db.exec('ALTER TABLE playlists ADD COLUMN sort_order INTEGER'); } catch { /* already exists */ }
  // Silent migration: created timestamp (required by Subsonic getPlaylists spec)
  try {
    db.exec('ALTER TABLE playlists ADD COLUMN created INTEGER');
    db.prepare('UPDATE playlists SET created = ? WHERE created IS NULL').run(Date.now());
  } catch { /* already exists */ }
  db.exec(`

    CREATE TABLE IF NOT EXISTS shared_playlists (
      playlistId TEXT NOT NULL UNIQUE,
      playlist TEXT NOT NULL,
      user TEXT NOT NULL, expires INTEGER, token TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_sp_expires ON shared_playlists(expires);

    CREATE TABLE IF NOT EXISTS scan_errors (
      guid      TEXT NOT NULL PRIMARY KEY,
      filepath  TEXT NOT NULL,
      vpath     TEXT NOT NULL,
      error_type TEXT NOT NULL,
      error_msg  TEXT,
      stack      TEXT,
      first_seen INTEGER NOT NULL,
      last_seen  INTEGER NOT NULL,
      count      INTEGER NOT NULL DEFAULT 1,
      fixed_at   INTEGER,
      fix_action TEXT,
      confirmed_at INTEGER
    );
    CREATE INDEX IF NOT EXISTS idx_se_last_seen ON scan_errors(last_seen);
    CREATE INDEX IF NOT EXISTS idx_se_vpath    ON scan_errors(vpath);
    CREATE INDEX IF NOT EXISTS idx_se_fixed_at ON scan_errors(fixed_at);

    CREATE TABLE IF NOT EXISTS scan_runs (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      scan_id     TEXT,
      vpath       TEXT NOT NULL,
      started_at  INTEGER,
      finished_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_scan_runs_finished_at ON scan_runs(finished_at);
    CREATE INDEX IF NOT EXISTS idx_scan_runs_vpath ON scan_runs(vpath);

    CREATE TABLE IF NOT EXISTS user_settings (
      username TEXT NOT NULL PRIMARY KEY,
      prefs    TEXT NOT NULL DEFAULT '{}',
      queue    TEXT NOT NULL DEFAULT 'null'
    );

    CREATE TABLE IF NOT EXISTS radio_stations (
      id      INTEGER PRIMARY KEY AUTOINCREMENT,
      user    TEXT NOT NULL,
      name    TEXT NOT NULL,
      genre   TEXT,
      country TEXT,
      link_a  TEXT,
      link_b  TEXT,
      link_c  TEXT,
      img     TEXT,
      sort_order INTEGER DEFAULT 0
    );
    CREATE INDEX IF NOT EXISTS idx_rs_user ON radio_stations(user);

    CREATE TABLE IF NOT EXISTS podcast_feeds (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      user         TEXT NOT NULL,
      url          TEXT NOT NULL,
      title        TEXT,
      description  TEXT,
      img          TEXT,
      author       TEXT,
      language     TEXT,
      last_fetched INTEGER,
      created_at   INTEGER
    );
    CREATE INDEX IF NOT EXISTS idx_pf_user ON podcast_feeds(user);

    CREATE TABLE IF NOT EXISTS podcast_episodes (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      feed_id       INTEGER NOT NULL,
      guid          TEXT NOT NULL,
      title         TEXT,
      description   TEXT,
      audio_url     TEXT NOT NULL,
      pub_date      INTEGER,
      duration_secs INTEGER DEFAULT 0,
      img           TEXT,
      played        INTEGER DEFAULT 0,
      play_position REAL DEFAULT 0,
      created_at    INTEGER,
      UNIQUE(feed_id, guid)
    );
    CREATE INDEX IF NOT EXISTS idx_pe_feed_id ON podcast_episodes(feed_id);

    CREATE TABLE IF NOT EXISTS smart_playlists (
      id       INTEGER PRIMARY KEY AUTOINCREMENT,
      user     TEXT NOT NULL,
      name     TEXT NOT NULL,
      filters  TEXT NOT NULL DEFAULT '{}',
      sort     TEXT NOT NULL DEFAULT 'artist',
      limit_n  INTEGER NOT NULL DEFAULT 100,
      created  INTEGER NOT NULL,
      UNIQUE(user, name)
    );
    CREATE INDEX IF NOT EXISTS idx_spl_user ON smart_playlists(user);

    CREATE TABLE IF NOT EXISTS genre_groups (
      id     INTEGER PRIMARY KEY DEFAULT 1,
      groups TEXT NOT NULL DEFAULT '[]'
    );

    CREATE TABLE IF NOT EXISTS radio_schedules (
      id           TEXT PRIMARY KEY,
      username     TEXT NOT NULL,
      station_name TEXT NOT NULL,
      stream_url   TEXT NOT NULL,
      art_file     TEXT,
      vpath        TEXT NOT NULL,
      start_time   TEXT NOT NULL,
      start_date   TEXT,
      duration_min INTEGER NOT NULL DEFAULT 60,
      recurrence   TEXT NOT NULL DEFAULT 'once',
      recur_days   TEXT,
      description  TEXT,
      enabled      INTEGER NOT NULL DEFAULT 1,
      created_at   INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_rsched_user    ON radio_schedules(username);
    CREATE INDEX IF NOT EXISTS idx_rsched_enabled ON radio_schedules(enabled);

    CREATE TABLE IF NOT EXISTS play_events (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id      TEXT NOT NULL,
      file_hash    TEXT NOT NULL,
      started_at   INTEGER NOT NULL,
      ended_at     INTEGER,
      duration_ms  INTEGER,
      played_ms    INTEGER,
      completed    INTEGER DEFAULT 0,
      skipped      INTEGER DEFAULT 0,
      source       TEXT,
      session_id   TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_pe_user_started      ON play_events(user_id, started_at);
    CREATE INDEX IF NOT EXISTS idx_pe_user_hash_started ON play_events(user_id, file_hash, started_at DESC);
    CREATE INDEX IF NOT EXISTS idx_pe_file_hash         ON play_events(file_hash);
    CREATE INDEX IF NOT EXISTS idx_pe_started_at        ON play_events(started_at DESC);
    CREATE INDEX IF NOT EXISTS idx_pe_session           ON play_events(session_id);
    DROP INDEX IF EXISTS idx_pe_user_hash;
    CREATE INDEX IF NOT EXISTS idx_pe_user_completed ON play_events(user_id, completed);

    CREATE TABLE IF NOT EXISTS listening_sessions (
      session_id   TEXT PRIMARY KEY,
      user_id      TEXT NOT NULL,
      started_at   INTEGER NOT NULL,
      ended_at     INTEGER,
      total_tracks INTEGER DEFAULT 0
    );
    CREATE INDEX IF NOT EXISTS idx_ls_user_started ON listening_sessions(user_id, started_at);

    CREATE TABLE IF NOT EXISTS radio_play_events (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id      TEXT NOT NULL,
      station_id   INTEGER,
      station_name TEXT NOT NULL,
      started_at   INTEGER NOT NULL,
      ended_at     INTEGER,
      listened_ms  INTEGER DEFAULT 0,
      session_id   TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_rpe_user_started ON radio_play_events(user_id, started_at);

    CREATE TABLE IF NOT EXISTS podcast_play_events (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id     TEXT NOT NULL,
      episode_id  INTEGER NOT NULL,
      feed_id     INTEGER NOT NULL,
      started_at  INTEGER NOT NULL,
      ended_at    INTEGER,
      played_ms   INTEGER DEFAULT 0,
      completed   INTEGER DEFAULT 0,
      session_id  TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_ppe_user_started ON podcast_play_events(user_id, started_at);
    CREATE INDEX IF NOT EXISTS idx_ppe_user_feed    ON podcast_play_events(user_id, feed_id);

    CREATE TABLE IF NOT EXISTS bookmarks (
      username TEXT NOT NULL,
      song_id  TEXT NOT NULL,
      position INTEGER NOT NULL DEFAULT 0,
      comment  TEXT,
      created  INTEGER NOT NULL,
      changed  INTEGER NOT NULL,
      PRIMARY KEY (username, song_id)
    );

    CREATE TABLE IF NOT EXISTS subsonic_api_keys (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      username   TEXT NOT NULL,
      api_key    TEXT NOT NULL UNIQUE,
      label      TEXT,
      created    INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_subsonic_api_keys_key ON subsonic_api_keys(api_key);
    CREATE INDEX IF NOT EXISTS idx_subsonic_api_keys_user ON subsonic_api_keys(username);

    CREATE TABLE IF NOT EXISTS passkeys (
      id              INTEGER PRIMARY KEY AUTOINCREMENT,
      username        TEXT NOT NULL,
      credential_id   TEXT NOT NULL UNIQUE,
      public_key      TEXT NOT NULL,
      counter         INTEGER NOT NULL DEFAULT 0,
      transports      TEXT,
      device_type     TEXT,
      backed_up       INTEGER NOT NULL DEFAULT 0,
      friendly_name   TEXT,
      created_at      INTEGER NOT NULL,
      last_used_at    INTEGER
    );
    CREATE INDEX IF NOT EXISTS idx_passkeys_username ON passkeys(username);
    CREATE INDEX IF NOT EXISTS idx_passkeys_cred_id  ON passkeys(credential_id);
  `);
  // Migration: add cuepoints column for databases created before this feature
  try { db.exec('ALTER TABLE files ADD COLUMN cuepoints TEXT'); } catch { /* already exists */ }
  // Auto-DJ skip learning: only skips of songs Auto-DJ picked itself count. Plays from before the column
  // carry no pick marker; the ones made with Auto-DJ on are taken as its picks, once, when the column is added.
  try {
    db.exec('ALTER TABLE play_events ADD COLUMN dj_pick INTEGER DEFAULT 0');
    db.exec("UPDATE play_events SET dj_pick = 1 WHERE source = 'autodj'");
  } catch { /* already exists */ }
  db.exec(`
    CREATE TABLE IF NOT EXISTS autodj_forget (
      user_id   TEXT NOT NULL,
      kind      TEXT NOT NULL,
      key       TEXT NOT NULL,
      forgot_at INTEGER NOT NULL,
      PRIMARY KEY (user_id, kind, key)
    )
  `);
  // Migration: add fixed_at column for scan-error auto-fix feature
  try { db.exec('ALTER TABLE scan_errors ADD COLUMN fixed_at INTEGER'); } catch { /* already exists */ }
  // Migration: add art_source column to track art provenance (embedded / directory / discogs)
  try { db.exec('ALTER TABLE files ADD COLUMN art_source TEXT'); } catch { /* already exists */ }
  // Migration: add audio_hash column for dual-hash identity (prevents data loss on transcodes)
  try { db.exec('ALTER TABLE files ADD COLUMN audio_hash TEXT'); } catch { /* already exists */ }
  try { db.exec('CREATE INDEX IF NOT EXISTS idx_files_audio_hash ON files(audio_hash)'); } catch { /* already exists */ }
  // Migration: add duration column (track length in seconds)
  try { db.exec('ALTER TABLE files ADD COLUMN duration REAL'); } catch { /* already exists */ }
  // Auto-DJ track-length window (minDuration/maxDuration) filters on this column
  // for every batch pick — index so it seeks instead of scanning. See _appendDurationFilter.
  db.exec('CREATE INDEX IF NOT EXISTS idx_files_duration ON files(duration)');
  // Migration: add description column to radio_schedules
  try { db.exec('ALTER TABLE radio_schedules ADD COLUMN description TEXT'); } catch { /* already exists */ }
  // Migration: add fix_action column to record what the fix button actually did
  try { db.exec('ALTER TABLE scan_errors ADD COLUMN fix_action TEXT'); } catch { /* already exists */ }
  // Migration: add confirmed_at column to record when a rescan confirmed the file is OK
  try { db.exec('ALTER TABLE scan_errors ADD COLUMN confirmed_at INTEGER'); } catch { /* already exists */ }
  // Migration: add artist_id / album_id columns for indexed Subsonic-style lookups
  try { db.exec('ALTER TABLE files ADD COLUMN artist_id TEXT'); } catch { /* already exists */ }
  try { db.exec('ALTER TABLE files ADD COLUMN album_id TEXT'); } catch { /* already exists */ }
  // Migration: add starred column to user_metadata for Subsonic star/unstar
  try { db.exec('ALTER TABLE user_metadata ADD COLUMN starred INTEGER DEFAULT 0'); } catch { /* already exists */ }
  // Migration: add sort_order to podcast_feeds for drag-to-reorder
  try { db.exec('ALTER TABLE podcast_feeds ADD COLUMN sort_order INTEGER DEFAULT 0'); } catch { /* already exists */ }
  // Migration: add trackOf (track total) for complete-album detection
  try { db.exec('ALTER TABLE files ADD COLUMN trackOf INTEGER'); } catch { /* already exists */ }
  // Migration: add cover_file to store the original cover image filename (e.g. "cover.jpg") discovered during scan
  try { db.exec('ALTER TABLE files ADD COLUMN cover_file TEXT'); } catch { /* already exists */ }
  // Migration: add pause_count to play_events to track user-initiated pauses
  try { db.exec('ALTER TABLE play_events ADD COLUMN pause_count INTEGER DEFAULT 0'); } catch { /* already exists */ }
  // Migration: AcoustID fingerprinting columns
  try { db.exec('ALTER TABLE files ADD COLUMN acoustid_id TEXT'); }     catch { /* noop */ }
  try { db.exec('ALTER TABLE files ADD COLUMN mbid TEXT'); }             catch { /* noop */ }
  try { db.exec('ALTER TABLE files ADD COLUMN acoustid_score REAL'); }   catch { /* noop */ }
  try { db.exec('ALTER TABLE files ADD COLUMN acoustid_status TEXT'); }  catch { /* noop */ }
  try { db.exec('ALTER TABLE files ADD COLUMN acoustid_ts INTEGER'); }   catch { /* noop */ }
  // Migration: AcoustID v2 — canonical MB title/artist stored from recordings meta
  try { db.exec('ALTER TABLE files ADD COLUMN mb_title TEXT'); }         catch { /* noop */ }
  try { db.exec('ALTER TABLE files ADD COLUMN mb_artist TEXT'); }        catch { /* noop */ }
  try { db.exec('ALTER TABLE files ADD COLUMN mb_artist_id TEXT'); }     catch { /* noop */ }
  // Migration: Tag Workshop — MusicBrainz enrichment columns (Phase 2)
  try { db.exec('ALTER TABLE files ADD COLUMN mb_album TEXT'); }              catch { /* noop */ }
  try { db.exec('ALTER TABLE files ADD COLUMN mb_year INTEGER'); }            catch { /* noop */ }
  try { db.exec('ALTER TABLE files ADD COLUMN mb_track INTEGER'); }           catch { /* noop */ }
  try { db.exec('ALTER TABLE files ADD COLUMN mb_release_id TEXT'); }         catch { /* noop */ }
  try { db.exec('ALTER TABLE files ADD COLUMN mb_enrichment_status TEXT'); }  catch { /* noop */ }
  try { db.exec('ALTER TABLE files ADD COLUMN mb_enriched_ts INTEGER'); }     catch { /* noop */ }
  try { db.exec('ALTER TABLE files ADD COLUMN mb_enrichment_error TEXT'); }   catch { /* noop */ }
  try { db.exec('ALTER TABLE files ADD COLUMN tag_status TEXT'); }            catch { /* noop */ }
  // Migration: Tag Workshop Phase 3 — per-physical-album grouping
  try { db.exec('ALTER TABLE files ADD COLUMN mb_album_dir TEXT'); }          catch { /* noop */ }
  // Migration: Tag Workshop — MB Text Search fallback columns (Phase 4)
  try { db.exec('ALTER TABLE files ADD COLUMN mb_text_search_status TEXT'); } catch { /* already exists */ }
  try { db.exec('ALTER TABLE files ADD COLUMN mb_text_search_score REAL'); }  catch { /* already exists */ }
  try { db.exec('ALTER TABLE files ADD COLUMN mb_text_search_ts INTEGER'); }  catch { /* already exists */ }
  try { db.exec('ALTER TABLE files ADD COLUMN mb_text_search_error TEXT'); }  catch { /* already exists */ }
  // Migration: audio technical metadata — bitrate (kbps), sample_rate (Hz), channels
  try { db.exec('ALTER TABLE files ADD COLUMN bitrate INTEGER'); }             catch { /* noop */ }
  try { db.exec('ALTER TABLE files ADD COLUMN sample_rate INTEGER'); }         catch { /* noop */ }
  try { db.exec('ALTER TABLE files ADD COLUMN channels INTEGER'); }            catch { /* noop */ }
  // Migration: album_artist tag (ID3 TPE2 / ALBUMARTIST) — stored separately from track artist
  try { db.exec('ALTER TABLE files ADD COLUMN album_artist TEXT'); }           catch { /* noop */ }
  // Migration: album_artist — ALBUMARTIST as fetched from MusicBrainz release artist-credit
  try { db.exec('ALTER TABLE files ADD COLUMN mb_album_artist TEXT'); }        catch { /* noop */ }
  // Backfill mb_album_dir for all existing enriched rows (idempotent)
  try {
    const _bfDir = db.prepare(
      "SELECT filepath, vpath FROM files WHERE mb_release_id IS NOT NULL AND mb_album_dir IS NULL"
    ).all();
    if (_bfDir.length > 0) {
      const _bfDirUpd = db.prepare('UPDATE files SET mb_album_dir = ? WHERE filepath = ? AND vpath = ?');
      db.exec('BEGIN');
      for (const r of _bfDir) _bfDirUpd.run(albumFolderPath(r.filepath) ?? '', r.filepath, r.vpath);
      db.exec('COMMIT');
    }
  } catch (e) { console.debug('[velvet]', e?.message ?? e); }
  db.exec('CREATE INDEX IF NOT EXISTS idx_files_mb_enrichment_status ON files(mb_enrichment_status)');
  db.exec('CREATE INDEX IF NOT EXISTS idx_files_tag_status ON files(tag_status)');
  db.exec('CREATE INDEX IF NOT EXISTS idx_files_mb_text_search_status ON files(mb_text_search_status)');
  // Tag Workshop performance: mb_release_id lookups and combined tag_status+mb_release_id listing queries
  db.exec('CREATE INDEX IF NOT EXISTS idx_files_mb_release_id ON files(mb_release_id)');
  db.exec('CREATE INDEX IF NOT EXISTS idx_files_tag_status_mb_release ON files(tag_status, mb_release_id)');
  // Reset any 'found' rows that have null mbid (processed with broken meta flag) so they re-queue
  try {
    const _fixCount = db.prepare("SELECT COUNT(*) AS n FROM files WHERE acoustid_status='found' AND mbid IS NULL").get().n;
    if (_fixCount > 0) {
      db.exec("UPDATE files SET acoustid_status = NULL, acoustid_ts = NULL WHERE acoustid_status = 'found' AND mbid IS NULL");
    }
  } catch (e) { console.debug('[velvet]', e?.message ?? e); }
  // Reset any rows stuck as 'pending' from a previous server crash.
  // Workers also reset these at startup, but this covers users who never re-start the worker.
  try { db.exec("UPDATE files SET acoustid_status = NULL WHERE acoustid_status = 'pending'"); } catch { /* noop */ }
  // Ensure indexes exist (IF NOT EXISTS is idempotent — safe on every startup)
  db.exec('CREATE INDEX IF NOT EXISTS idx_files_artist_id ON files(artist_id)');
  db.exec('CREATE INDEX IF NOT EXISTS idx_files_album_id ON files(album_id)');
  // Covering index for getAaFileForDir: fast folder-art lookups by (vpath, filepath prefix)
  db.exec('CREATE INDEX IF NOT EXISTS idx_files_vpath_filepath_aa ON files(vpath, filepath, aaFile)');
  // AcoustID: worker scans for NULL status to find unprocessed files
  db.exec('CREATE INDEX IF NOT EXISTS idx_files_acoustid_status ON files(acoustid_status)');
  // Composite index for the MB enrichment worker queue (acoustid_status + mb_enrichment_status + mbid)
  db.exec('CREATE INDEX IF NOT EXISTS idx_files_mb_enrich_queue ON files(acoustid_status, mb_enrichment_status, mbid)');
  // One-time backfill: compute artist_id / album_id for all records added before this migration
  const _bfCount = db.prepare('SELECT COUNT(*) AS cnt FROM files WHERE artist_id IS NULL').get().cnt;
  if (_bfCount > 0) {
    const _bfRows = db.prepare('SELECT rowid, artist, album FROM files WHERE artist_id IS NULL').all();
    const _bfUpd  = db.prepare('UPDATE files SET artist_id = ?, album_id = ? WHERE rowid = ?');
    db.exec('BEGIN');
    for (const r of _bfRows) _bfUpd.run(_makeArtistId(r.artist), _makeAlbumId(r.artist, r.album), r.rowid);
    db.exec('COMMIT');
  }

  // ── One-time recompute: folder-based album_id ──────────────────────────────
  // Subsonic clients group albums by the album_id column. To make that grouping
  // match how the library is organised on disk (folder = album, incl. multi-disc
  // and Various-Artists compilations), recompute album_id for every row with the
  // folder-based scheme. Gated by PRAGMA user_version so it runs once per scheme
  // bump and is skipped on every subsequent boot.
  //   v1 — folder-based for albumsOnly folders only
  //   v2 — folder-based for ALL folders (a folder of loose tracks is one album)
  //   v3 — repair rows the folder-metadata backfill wrote with the tag-based id,
  //        and regroup mb_album_dir with the album-view disc-folder rule
  const _ALBUM_ID_SCHEME_VERSION = 3;
  try {
    const _uv = db.prepare('PRAGMA user_version').get().user_version || 0;
    if (_uv < _ALBUM_ID_SCHEME_VERSION) {
      const _aiRows = db.prepare('SELECT rowid, vpath, filepath, artist, album FROM files').all();
      const _aiUpd  = db.prepare('UPDATE files SET album_id = ? WHERE rowid = ?');
      db.exec('BEGIN');
      for (const r of _aiRows) _aiUpd.run(_albumIdFor(r.vpath, r.filepath, r.artist, r.album), r.rowid);
      const _mdUpd = db.prepare('UPDATE files SET mb_album_dir = ? WHERE rowid = ?');
      for (const r of db.prepare('SELECT rowid, filepath FROM files WHERE mb_release_id IS NOT NULL').all()) {
        _mdUpd.run(albumFolderPath(r.filepath) ?? '', r.rowid);
      }
      db.exec('COMMIT');
      db.exec(`PRAGMA user_version = ${_ALBUM_ID_SCHEME_VERSION}`);
      console.log(`[velvet] album_id recomputed (folder-based, scheme v${_ALBUM_ID_SCHEME_VERSION}) for ${_aiRows.length} rows`);
    }
  } catch (e) {
    try { db.exec('ROLLBACK'); } catch { /* no active txn */ }
    console.debug('[velvet] album_id recompute skipped:', e?.message ?? e);
  }

  // v4 — one-time repair of rows the on-demand indexer stored with a SHA-256 hash (scanner uses MD5).
  // Only after the v3 album_id pass succeeded, since user_version is shared with it.
  const _uvNow = db.prepare('PRAGMA user_version').get().user_version || 0;
  if (_uvNow >= _ALBUM_ID_SCHEME_VERSION && _uvNow < HASH_REPAIR_VERSION) {
    repairLongHashes().catch(e => console.debug('[velvet] hash repair skipped:', e?.message ?? e));
  }

  // v5 — drop the audio_features table: nothing ever wrote to it (BPM/key live in files).
  // Waits for the async v4 repair, which sets user_version 4 when it finishes.
  if (_uvNow === HASH_REPAIR_VERSION) {
    db.exec('DROP TABLE IF EXISTS audio_features');
    db.exec(`PRAGMA user_version = ${AUDIO_FEATURES_DROP_VERSION}`);
  }

  // v6 — user_metadata.lp is epoch ms; Subsonic scrobbles used to store seconds (anything below 1e11 is seconds)
  if ((db.prepare('PRAGMA user_version').get().user_version || 0) === AUDIO_FEATURES_DROP_VERSION) {
    db.exec('UPDATE user_metadata SET lp = lp * 1000 WHERE lp IS NOT NULL AND lp < 100000000000');
    db.exec(`PRAGMA user_version = ${LP_MS_VERSION}`);
  }

  // ── album_version columns (added post-initial-release) ─────────────────────
  try { db.exec('ALTER TABLE files ADD COLUMN album_version TEXT'); }        catch { /* noop */ }
  try { db.exec('ALTER TABLE files ADD COLUMN album_version_source TEXT'); } catch { /* already exists */ }
  try { db.exec('ALTER TABLE files ADD COLUMN bit_depth INTEGER'); }         catch { /* noop */ }

  // ── Additional migration indexes (idempotent, safe on every startup) ──────
  // aaFile: used by countArtUsage (per-file during art cleanup) and getLiveArtFilenames
  db.exec('CREATE INDEX IF NOT EXISTS idx_files_aaFile ON files(aaFile)');
  // (vpath, sID): used by getStaleFileHashes and removeStaleFiles after every scan pass
  db.exec('CREATE INDEX IF NOT EXISTS idx_files_vpath_sID ON files(vpath, sID)');
  // Effective artist: COALESCE(album_artist, artist) — used by artist browse and artist rebuild
  db.exec('CREATE INDEX IF NOT EXISTS idx_files_effective_artist ON files(COALESCE(album_artist, artist))');
  // user_metadata sort/filter indexes: Recently Played, Most Played, Rated, Starred
  db.exec('CREATE INDEX IF NOT EXISTS idx_um_user_lp      ON user_metadata(user, lp)');
  db.exec('CREATE INDEX IF NOT EXISTS idx_um_user_pc      ON user_metadata(user, pc)');
  db.exec('CREATE INDEX IF NOT EXISTS idx_um_user_rating  ON user_metadata(user, rating)');
  db.exec('CREATE INDEX IF NOT EXISTS idx_um_user_starred ON user_metadata(user, starred)');

  // ── FTS5 full-text index (songs) ─────────────────────────────────────────
  // External-content table: FTS5 tokenises title/artist/album_artist/album/album_version/filepath
  // from the `files` table without duplicating the raw data.
  // unicode61 tokenizer with remove_diacritics=1: café == cafe, case-insensitive.
  //
  // Migration: if fts_files exists but lacks album_version or album_artist, drop and
  // recreate it — external-content tables cannot be ALTER TABLE'd. Data lives in
  // `files`; a rebuild restores everything with zero data loss.
  try {
    db.prepare('SELECT album_version, album_artist FROM fts_files LIMIT 0').run();
    // Full schema already in place — standard empty-index check
    const _ftsDataRows = db.prepare('SELECT COUNT(*) AS cnt FROM fts_files_data').get().cnt;
    if (_ftsDataRows < 5) {
      db.exec("INSERT INTO fts_files(fts_files) VALUES ('rebuild')");
    }
  } catch {
    // Missing album_version, album_artist, or fresh install — recreate the table.
    db.exec('DROP TABLE IF EXISTS fts_files');
    db.exec(`CREATE VIRTUAL TABLE fts_files USING fts5(
      title, artist, album_artist, album, album_version, filepath,
      content='files', content_rowid='rowid',
      tokenize='unicode61 remove_diacritics 1'
    )`);
    db.exec("INSERT INTO fts_files(fts_files) VALUES ('rebuild')");
  }

  // ── Folder index ─────────────────────────────────────────────────────────
  // One row per unique directory path extracted from files.filepath.
  // folder_name = the last path component (most information-dense part).
  db.exec(`CREATE TABLE IF NOT EXISTS folders (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    vpath       TEXT NOT NULL,
    dirpath     TEXT NOT NULL,
    folder_name TEXT NOT NULL,
    UNIQUE(vpath, dirpath)
  )`);
  db.exec('CREATE INDEX IF NOT EXISTS idx_folders_vpath ON folders(vpath)');
  db.exec(`CREATE VIRTUAL TABLE IF NOT EXISTS fts_folders USING fts5(
    folder_name,
    content='folders', content_rowid='id',
    tokenize='trigram'
  )`);

  // ── Normalized artist index ───────────────────────────────────────────────
  // One row per unique normalized artist name. artist_raw_variants stores all
  // raw tag variants that normalize to the same name (JSON array).
  // The DB itself is NOT modified — normalization happens at index-build time.
  db.exec(`CREATE TABLE IF NOT EXISTS artists_normalized (
    id                  INTEGER PRIMARY KEY AUTOINCREMENT,
    artist_clean        TEXT NOT NULL UNIQUE,
    artist_raw_variants TEXT NOT NULL DEFAULT '[]'
  )`);
  db.exec(`CREATE VIRTUAL TABLE IF NOT EXISTS fts_artists USING fts5(
    artist_clean,
    content='artists_normalized', content_rowid='id',
    tokenize='trigram'
  )`);
  // Migrations: add columns introduced after initial release
  try { db.exec("ALTER TABLE artists_normalized ADD COLUMN vpaths_json    TEXT DEFAULT '[]'"); } catch { /* already exists */ }
  try { db.exec("ALTER TABLE artists_normalized ADD COLUMN bio           TEXT"); }             catch { /* already exists */ }
  try { db.exec("ALTER TABLE artists_normalized ADD COLUMN image_file    TEXT"); }             catch { /* already exists */ }
  try { db.exec("ALTER TABLE artists_normalized ADD COLUMN image_source  TEXT"); }             catch { /* already exists */ }
  try { db.exec("ALTER TABLE artists_normalized ADD COLUMN last_fetched  INTEGER"); }          catch { /* already exists */ }
  try { db.exec("ALTER TABLE artists_normalized ADD COLUMN image_flag_wrong INTEGER DEFAULT 0"); } catch { /* already exists */ }
  try { db.exec("ALTER TABLE artists_normalized ADD COLUMN name_override INTEGER DEFAULT 0"); } catch { /* already exists */ }
  try { db.exec("ALTER TABLE artists_normalized ADD COLUMN song_count    INTEGER DEFAULT 0"); } catch { /* already exists */ }
  try { db.exec("ALTER TABLE artists_normalized ADD COLUMN mbid          TEXT"); }             catch { /* already exists */ }
  try { db.exec("ALTER TABLE artists_normalized ADD COLUMN fanart_file   TEXT"); }             catch { /* already exists */ }
  try { db.exec("ALTER TABLE artists_normalized ADD COLUMN genre         TEXT"); }             catch { /* already exists */ }
  try { db.exec("ALTER TABLE artists_normalized ADD COLUMN country       TEXT"); }             catch { /* already exists */ }
  try { db.exec("ALTER TABLE artists_normalized ADD COLUMN formed_year   INTEGER"); }          catch { /* already exists */ }
  try { db.exec("ALTER TABLE artists_normalized ADD COLUMN sort_name     TEXT"); }             catch { /* already exists */ }
  db.exec('CREATE INDEX IF NOT EXISTS idx_artists_normalized_sort_name ON artists_normalized(sort_name)');

  // ── ReplayGain 2.0 / EBU R128 measurement columns (added v6.14.0) ─────────
  // Worker-measured values (rsgain / ffmpeg ebur128)
  try { db.exec('ALTER TABLE files ADD COLUMN rg_integrated_lufs  REAL'); }    catch { /* noop */ }
  try { db.exec('ALTER TABLE files ADD COLUMN rg_true_peak_dbfs   REAL'); }    catch { /* noop */ }
  try { db.exec('ALTER TABLE files ADD COLUMN rg_track_gain_db    REAL'); }    catch { /* noop */ }
  try { db.exec('ALTER TABLE files ADD COLUMN rg_lra              REAL'); }    catch { /* noop */ }
  try { db.exec('ALTER TABLE files ADD COLUMN rg_album_gain_db    REAL'); }    catch { /* noop */ }
  try { db.exec('ALTER TABLE files ADD COLUMN rg_album_peak_dbfs  REAL'); }    catch { /* noop */ }
  try { db.exec('ALTER TABLE files ADD COLUMN rg_measured_ts      INTEGER'); } catch { /* already exists */ }
  try { db.exec('ALTER TABLE files ADD COLUMN rg_measurement_tool TEXT'); }    catch { /* noop */ }
  try { db.exec('ALTER TABLE files ADD COLUMN rg_measurement_error TEXT'); }   catch { /* noop */ }

  // ── BPM & Key Analysis ────────────────────────────────────────────────────
  try { db.exec('ALTER TABLE files ADD COLUMN bpm            INTEGER'); } catch { /* already exists */ }
  try { db.exec('ALTER TABLE files ADD COLUMN musical_key    TEXT'); }    catch { /* noop */ }
  try { db.exec('ALTER TABLE files ADD COLUMN bpm_source     TEXT'); }    catch { /* noop */ }
  try { db.exec('ALTER TABLE files ADD COLUMN ab_status      TEXT'); }    catch { /* noop */ }
  try { db.exec('ALTER TABLE files ADD COLUMN bpm_status     TEXT'); }    catch { /* noop */ }
  try { db.exec('ALTER TABLE files ADD COLUMN bpm_raw        REAL'); }    catch { /* noop */ }
  // Similar-songs performance: BPM range filter + musical-key equality — must be after the ADD COLUMN migrations above
  db.exec('CREATE INDEX IF NOT EXISTS idx_files_bpm ON files(bpm)');
  db.exec('CREATE INDEX IF NOT EXISTS idx_files_musical_key ON files(musical_key)');

  // ── RG backup table — stores pre-reset snapshot for undo-reset-all ────────
  // One row per file (file_rowid = rowid in `files`). Replaced atomically on
  // every Reset All; deleted on Undo or when the worker starts a new pass.
  db.exec(`CREATE TABLE IF NOT EXISTS rg_backup (
    file_rowid          INTEGER PRIMARY KEY,
    rg_measured_ts      INTEGER,
    rg_measurement_tool TEXT,
    rg_integrated_lufs  REAL,
    rg_true_peak_dbfs   REAL,
    rg_track_gain_db    REAL,
    rg_lra              REAL,
    rg_album_gain_db    REAL,
    rg_album_peak_dbfs  REAL,
    reset_ts            INTEGER NOT NULL
  )`);

  // ── Smart Playlist ML tables ──────────────────────────────────────────────
  db.exec(`CREATE TABLE IF NOT EXISTS sp_slot_profiles (
    user_id       TEXT NOT NULL,
    slot          TEXT NOT NULL,
    profile       TEXT NOT NULL DEFAULT '[0.5,0.5,0.5,0.5,0.5,0.5,0.5]',
    play_count    INTEGER DEFAULT 0,
    last_event_id INTEGER DEFAULT 0,
    updated_at    INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (user_id, slot)
  )`);

  db.exec(`CREATE TABLE IF NOT EXISTS sp_generated_playlists (
    user_id      TEXT NOT NULL,
    slot         TEXT NOT NULL,
    tracks       TEXT NOT NULL DEFAULT '[]',
    generated_at INTEGER NOT NULL,
    PRIMARY KEY (user_id, slot)
  )`);

  // ── Subsonic Play Queue (savePlayQueue / getPlayQueue) ────────────────────
  db.exec(`CREATE TABLE IF NOT EXISTS play_queues (
    username   TEXT PRIMARY KEY,
    current_id TEXT,
    position_ms INTEGER NOT NULL DEFAULT 0,
    changed    INTEGER NOT NULL,
    changed_by TEXT,
    song_ids   TEXT NOT NULL DEFAULT '[]'
  )`);

  // ── Genre families (Auto-DJ) + AI-assist usage ───────────────────────────
  // kind 'genre': key = canonical tag key (genre-merge toKey); kind 'folder':
  // key = "vpath/dir[/subdir]". Only status 'approved' rows ever affect
  // playback; 'proposed' rows wait for the admin.
  db.exec(`CREATE TABLE IF NOT EXISTS genre_family_profiles (
    id     INTEGER PRIMARY KEY AUTOINCREMENT,
    name   TEXT NOT NULL,
    active INTEGER NOT NULL DEFAULT 0,
    ts     INTEGER
  )`);
  // Rules live per profile; a table from before profiles existed is carried over as profile 1.
  const gfrCols = db.prepare('PRAGMA table_info(genre_family_rules)').all().map(c => c.name);
  const gfrLegacy = gfrCols.length > 0 && !gfrCols.includes('profile');
  if (gfrLegacy) db.exec('ALTER TABLE genre_family_rules RENAME TO genre_family_rules_v1');
  db.exec(`CREATE TABLE IF NOT EXISTS genre_family_rules (
    profile         INTEGER NOT NULL DEFAULT 1,
    kind            TEXT NOT NULL,
    key             TEXT NOT NULL,
    label           TEXT,
    family          TEXT,
    status          TEXT NOT NULL DEFAULT 'proposed',
    proposed_family TEXT,
    confidence      REAL,
    note            TEXT,
    source          TEXT,
    ts              INTEGER,
    PRIMARY KEY (profile, kind, key)
  )`);
  if (gfrLegacy) {
    db.exec(`INSERT INTO genre_family_rules (profile, kind, key, label, family, status, proposed_family, confidence, note, source, ts)
      SELECT 1, kind, key, label, family, status, proposed_family, confidence, note, source, ts FROM genre_family_rules_v1`);
    db.exec('DROP TABLE genre_family_rules_v1');
  }
  if (!db.prepare('SELECT COUNT(*) AS c FROM genre_family_profiles').get().c) {
    db.prepare("INSERT INTO genre_family_profiles (id, name, active, ts) VALUES (1, 'Profile 1', 1, ?)").run(Date.now());
  }
  db.exec(`CREATE TABLE IF NOT EXISTS ai_usage (
    month         TEXT PRIMARY KEY,
    calls         INTEGER NOT NULL DEFAULT 0,
    input_tokens  INTEGER NOT NULL DEFAULT 0,
    output_tokens INTEGER NOT NULL DEFAULT 0,
    usd           REAL NOT NULL DEFAULT 0
  )`);
  // Similar-artist answers per source (api/similar-sources.js), so a restart or
  // an outage at the source does not empty Auto-DJ.
  db.exec(`CREATE TABLE IF NOT EXISTS similar_cache (
    source     TEXT NOT NULL,
    key        TEXT NOT NULL,
    fetched_at INTEGER NOT NULL,
    payload    TEXT NOT NULL,
    PRIMARY KEY (source, key)
  )`);
  db.exec('CREATE INDEX IF NOT EXISTS idx_files_mb_artist_id ON files(mb_artist_id)');
  // What each folder is, written by the model after reading the library
  // (util/ai-library-notes.js); 'edited' rows are the admin's and never overwritten.
  db.exec(`CREATE TABLE IF NOT EXISTS ai_library_notes (
    key     TEXT PRIMARY KEY,
    vpath   TEXT NOT NULL,
    folder  TEXT NOT NULL,
    depth   INTEGER NOT NULL,
    kind    TEXT NOT NULL DEFAULT 'other',
    note    TEXT NOT NULL DEFAULT '',
    aliases TEXT NOT NULL DEFAULT '[]',
    ask     TEXT NOT NULL DEFAULT '',
    n       INTEGER NOT NULL DEFAULT 0,
    source  TEXT NOT NULL DEFAULT 'ai',
    ts      INTEGER NOT NULL DEFAULT 0
  )`);

  // ── Missing indexes (added post-initial-release) ──────────────────────────
  // Artist Home page: ORDER BY song_count DESC LIMIT 20 — was a full 18k-row
  // scan + temp B-TREE sort on every page load.
  db.exec('CREATE INDEX IF NOT EXISTS idx_an_song_count ON artists_normalized(song_count DESC)');
  // Audit queries: WHERE image_flag_wrong=1 — full scan without this index.
  db.exec('CREATE INDEX IF NOT EXISTS idx_an_image_flag ON artists_normalized(image_flag_wrong, song_count DESC)');
  // Artist browse: WHERE vpath=? AND artist=? — was hitting idx_files_vpath_sID
  // then scanning the entire vpath partition to match artist.
  db.exec('CREATE INDEX IF NOT EXISTS idx_files_vpath_artist ON files(vpath, artist)');

  // ── Cache hot-path prepared statements ───────────────────────────────────
  // These functions are called once per file during scans (up to 123K times).
  // Caching avoids re-running sqlite3_prepare_v2 on every call.
  Object.assign(_s, {
    findFile:       db.prepare('SELECT rowid AS id, * FROM files WHERE filepath = ? AND vpath = ?'),
    updateScanId:   db.prepare('UPDATE files SET sID = ? WHERE filepath = ? AND vpath = ?'),
    updateArt:      db.prepare('UPDATE files SET aaFile = ?, sID = ?, art_source = ?, cover_file = ? WHERE filepath = ? AND vpath = ?'),
    updateAlbumCoverFile: db.prepare('UPDATE files SET cover_file = ? WHERE vpath = ? AND album_id = ?'),
    countArtUsage:  db.prepare('SELECT COUNT(*) AS cnt FROM files WHERE aaFile = ?'),
    updateCue:      db.prepare('UPDATE files SET cuepoints = ? WHERE filepath = ? AND vpath = ?'),
    updateDuration: db.prepare('UPDATE files SET duration = ? WHERE filepath = ? AND vpath = ?'),
    updateTechMeta: db.prepare('UPDATE files SET bitrate = ?, sample_rate = ?, channels = ?, bit_depth = ? WHERE filepath = ? AND vpath = ?'),
    updateAlbumVersion: db.prepare('UPDATE files SET album_version = ?, album_version_source = ? WHERE filepath = ? AND vpath = ?'),
    liveArt:        db.prepare('SELECT DISTINCT aaFile FROM files WHERE aaFile IS NOT NULL'),
    liveHashes:     db.prepare('SELECT DISTINCT hash FROM files WHERE hash IS NOT NULL'),
    staleHashes:    db.prepare('SELECT hash FROM files WHERE vpath = ? AND (sID IS NULL OR sID != ?) AND hash IS NOT NULL'),
    removeStale:    db.prepare('DELETE FROM files WHERE vpath = ? AND (sID IS NULL OR sID != ?)'),
    clearScanIds:   db.prepare('UPDATE files SET sID = NULL WHERE vpath = ? AND sID IS NOT ?'),
    removeByPath:   db.prepare('DELETE FROM files WHERE filepath = ? AND vpath = ?'),
    rgByHash:       db.prepare(`
      SELECT rg_measured_ts, rg_measurement_tool, rg_integrated_lufs,
             rg_true_peak_dbfs, rg_track_gain_db, rg_lra,
             rg_album_gain_db, rg_album_peak_dbfs
      FROM files
      WHERE hash = ? AND rg_measured_ts > 0
      ORDER BY rg_measured_ts DESC, rowid DESC
      LIMIT 1
    `),
    insertScanRun:  db.prepare('INSERT INTO scan_runs (scan_id, vpath, started_at, finished_at) VALUES (?, ?, ?, ?)'),
    getLastScanRun: db.prepare('SELECT MAX(finished_at) AS ts FROM scan_runs'),
    insertFileTs:   db.prepare('SELECT ts FROM files WHERE hash = ? AND ts IS NOT NULL LIMIT 1'),
    insertFileRow:  db.prepare(
      'INSERT INTO files (title, artist, album_artist, year, album, filepath, format, track, trackOf, disk, modified, hash, audio_hash, aaFile, vpath, ts, sID, replaygainTrackDb, genre, cuepoints, art_source, duration, artist_id, album_id, cover_file, bitrate, sample_rate, channels, album_version, album_version_source, bit_depth, bpm, musical_key, bpm_source, ab_status) ' +
      'VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'),
    restoreInsertedRg: db.prepare(`
      UPDATE files SET
        rg_measured_ts = ?,
        rg_measurement_tool = ?,
        rg_integrated_lufs = ?,
        rg_true_peak_dbfs = ?,
        rg_track_gain_db = ?,
        rg_lra = ?,
        rg_album_gain_db = ?,
        rg_album_peak_dbfs = ?
      WHERE rowid = ?
    `),
    // FTS5 write statements — used in insert / remove / tag-update paths
    ftsInsert:  db.prepare('INSERT INTO fts_files(rowid, title, artist, album_artist, album, album_version, filepath) VALUES (?, ?, ?, ?, ?, ?, ?)'),
    ftsDel:     db.prepare("INSERT INTO fts_files(fts_files, rowid, title, artist, album_artist, album, album_version, filepath) VALUES ('delete', ?, ?, ?, ?, ?, ?, ?)"),
    ftsRebuild: db.prepare("INSERT INTO fts_files(fts_files) VALUES ('rebuild')"),
    // Metadata lookup — called on every queue restore; caching avoids repeated prepare overhead
    getFileWithMeta: db.prepare(`
      SELECT f.rowid AS id, f.*, um.rating
      FROM files f
      LEFT JOIN user_metadata um ON f.hash = um.hash AND um.user = ?
      WHERE f.filepath = ? AND f.vpath = ?`),
    // Artist search — static SQL (all vpath filtering done in JS); cached here
    // to avoid re-prepare on every keystroke.
    searchArtists: db.prepare(`
      SELECT an.id, an.artist_clean, an.artist_raw_variants, an.vpaths_json, an.sort_name
      FROM artists_normalized an
      JOIN fts_artists fa ON an.id = fa.rowid
      WHERE fts_artists MATCH ?
      ORDER BY rank`),  // No LIMIT — full result set returned for accurate counts
  });
  // Run ANALYZE deferred so startup latency is not affected.
  // ANALYZE populates sqlite_stat1 with accurate row counts, letting the query
  // planner make optimal decisions for FTS JOIN queries and ORDER BY plans.
  // Critical for Docker deployments with multiple music roots.
  setImmediate(() => { try { db.exec('ANALYZE'); } catch (e) { console.debug('[velvet]', e?.message ?? e); } });
}

export function close() {
  if (db) { db.close(); }
}

// Produce a clean, fully-checkpointed, WAL-free snapshot of the database at
// destPath. Uses SQLite's built-in VACUUM INTO which is safe to run while the
// database is live (no external lock required).
export function vacuumInto(destPath) {
  db.exec(`VACUUM INTO '${destPath.replaceAll("'", "''")}'`);
}

export function beginTransactionStrict() {
  db.exec('BEGIN');
}
export function commitTransactionStrict() {
  db.exec('COMMIT');
}
export function rollbackTransactionStrict() {
  db.exec('ROLLBACK');
}
export function savepoint(name) { db.exec(`SAVEPOINT ${name}`); }
export function releasePoint(name) { db.exec(`RELEASE ${name}`); }
export function rollbackToPoint(name) { db.exec(`ROLLBACK TO ${name}`); }

// ── Rebuild folder index ──────────────────────────────────────────────────
// Called after every scan completes. Extracts all unique directory paths from
// the files table, populates the `folders` table, and rebuilds fts_folders.
export function rebuildFolderIndex() {
  // Extract unique (vpath, dirpath) combinations from files.filepath
  const rows = db.prepare(
    "SELECT vpath, filepath FROM files WHERE filepath IS NOT NULL"
  ).all();

  const seen = new Set();
  const toInsert = [];
  for (const row of rows) {
    // dirpath = everything except the filename (last path component)
    const slashIdx = row.filepath.lastIndexOf('/');
    if (slashIdx <= 0) continue; // file is directly at root of vpath, no folder
    const dirpath = row.filepath.slice(0, slashIdx);
    const key = `${row.vpath}\0${dirpath}`;
    if (seen.has(key)) continue;
    seen.add(key);
    // folder_name = the last component of the dirpath
    const lastSlash = dirpath.lastIndexOf('/');
    const folder_name = lastSlash >= 0 ? dirpath.slice(lastSlash + 1) : dirpath;
    toInsert.push({ vpath: row.vpath, dirpath, folder_name });
  }

  db.exec('BEGIN');
  db.exec('DELETE FROM folders');
  const ins = db.prepare('INSERT INTO folders (vpath, dirpath, folder_name) VALUES (?, ?, ?)');
  for (const r of toInsert) ins.run(r.vpath, r.dirpath, r.folder_name);
  db.exec('COMMIT');

  // Rebuild FTS from the freshly populated folders table
  db.exec("INSERT INTO fts_folders(fts_folders) VALUES ('rebuild')");
}

// ── Rebuild normalized artist index ──────────────────────────────────────
// Called after every scan completes. Groups all raw artist tag values by their
// normalized form and stores the grouping in artists_normalized.
// Uses the smart buildArtistGroups() algorithm that:
//   • merges zero-padded duplicates ("01 DJ Deep" → "DJ Deep") when a clean
//     version exists with ≥50% as many songs
//   • preserves real digit-named artists ("2 Unlimited", "808 State", "50 Cent")
//   • preserves admin-set name_override, bio, image_file across rebuilds
// Queued callbacks to fire after the current in-flight rebuild completes.
const _rebuildDoneCallbacks = [];

/**
 * Inner logic: spawns the artist-rebuild worker thread and returns a Promise
 * that resolves (never rejects) when the worker exits.  The broker awaits
 * this Promise before starting any subsequent task.
 */
function _doRebuildArtistIndex() {
  return new Promise((resolve) => {
    const filter = getArtistFolderFilter();
    const worker = new Worker(_workerPath, {
      workerData: {
        dbPath: _dbPath,
        vpaths: filter.vpaths,
        includeFilepathPrefixes: filter.includeFilepathPrefixes,
        excludeFilepathPrefixes: filter.excludeFilepathPrefixes,
      },
    });

    let failure = null;
    worker.on('message', msg => {
      if (msg.error) {
        failure = new Error(msg.error);
        import('winston').then(w => w.default.error(`Artist index rebuild failed: ${msg.error}`)).catch(() => {});
      }
    });

    worker.on('error', err => {
      failure = err;
      import('winston').then(w => w.default.error(`Artist rebuild worker error: ${err.message}`)).catch(() => {});
    });

    worker.on('exit', code => {
      if (!failure && code !== 0) failure = new Error(`Artist rebuild worker exited with code ${code}`);
      const cbs = _rebuildDoneCallbacks.splice(0);
      for (const cb of cbs) { try { cb(failure); } catch (e) { console.debug('[velvet]', e?.message ?? e); } }
      resolve();
    });
  });
}

export function rebuildArtistIndex(onComplete) {
  if (typeof onComplete === 'function') _rebuildDoneCallbacks.push(onComplete);
  broker.submit('artist-rebuild', 'Artist index rebuild', _doRebuildArtistIndex);
}

// Helper: build IN clause for variable-length arrays
function vpathFilter(vpaths, ignoreVPaths) {
  const filtered = [];
  for (const v of vpaths) {
    if (ignoreVPaths && typeof ignoreVPaths === 'object' && ignoreVPaths.includes(v)) {
      continue;
    }
    filtered.push(v);
  }
  return filtered;
}

// Returns an additional AND clause that restricts filepath to a subfolder prefix.
// Used when a Subsonic client selects a child vpath (stored in DB under a parent vpath).
function prefixClause(prefix, col = 'filepath') {
  if (!prefix) return { sql: '', params: [] };
  const escaped = prefix.replaceAll(/[%_\\]/g, String.raw`\$&`);
  return { sql: String.raw` AND ${col} LIKE ? ESCAPE '\'`, params: [escaped + '%'] };
}

export function getArtistFolderFilter(folders = config.program?.folders || {}) {
  const entries = Object.entries(folders);

  const rootNames = entries.map(([name]) => name).filter(name => !parentVpathOf(name, folders));
  const allowedRoots = new Set();
  const includeFilepathPrefixes = [];
  const excludeFilepathPrefixes = [];

  for (const rootName of rootNames) {
    const rootFolder = folders[rootName] || {};
    if (rootFolder.type === 'excluded') continue;

    const rootEnabled = rootFolder.artistsOn !== false;
    const rootPath = normRoot(rootFolder.root);
    const descendants = entries.filter(([name, folder]) => {
      if (name === rootName) return false;
      if ((folder.type || 'music') === 'excluded') return false;
      return rootVpathOf(name, folders).vpath === rootName;
    });

    const enabledPrefixes = [];
    for (const [, folder] of descendants) {
      const prefix = normRoot(folder.root).slice(rootPath.length);
      if (!prefix) continue;
      if (folder.artistsOn === false) {
        excludeFilepathPrefixes.push({ vpath: rootName, prefix });
      } else if (!rootEnabled) {
        enabledPrefixes.push(prefix);
      }
    }

    if (rootEnabled) {
      allowedRoots.add(rootName);
      continue;
    }

    if (enabledPrefixes.length > 0) {
      allowedRoots.add(rootName);
      for (const prefix of enabledPrefixes) {
        includeFilepathPrefixes.push({ vpath: rootName, prefix });
      }
    }
  }

  return {
    vpaths: [...allowedRoots],
    includeFilepathPrefixes,
    excludeFilepathPrefixes,
  };
}

// File Operations
export function findFileByPath(filepath, vpath) {
  const row = _s.findFile.get(filepath, vpath);
  return row || null;
}

// Batch lookup: returns a Map<filepath, row> for all matching filepaths.
// Uses the cached _s.findFile prepared statement in a read transaction —
// avoids building dynamic SQL with variable-length IN clauses, which can
// trigger SQLITE_MAX_VARIABLE_NUMBER errors in node:sqlite's DatabaseSync.
export function findFilesByPaths(filepaths, vpath) {
  const map = new Map();
  if (!filepaths.length) return map;
  for (const fp of filepaths) {
    const row = _s.findFile.get(fp, vpath);
    if (row) map.set(fp, row);
  }
  return map;
}

export function updateFileScanId(file, scanId) {
  _s.updateScanId.run(scanId, file.filepath, file.vpath);
}

// Batch scanId update: wraps all individual UPDATEs in a single transaction.
// Reduces 200 auto-commit transactions to 1, giving ~200x write throughput.
export function batchUpdateScanIds(filepaths, vpath, scanId) {
  db.exec('SAVEPOINT batchScanIds');
  try {
    for (const fp of filepaths) _s.updateScanId.run(scanId, fp, vpath);
    db.exec('RELEASE batchScanIds');
  } catch (e) {
    db.exec('ROLLBACK TO batchScanIds');
    throw e;
  }
}

export function updateFileArt(filepath, vpath, aaFile, scanId, artSource = null, coverFile = null) {
  _s.updateArt.run(aaFile, scanId, artSource, coverFile, filepath, vpath);
}

export function updateAlbumCoverFile(vpath, albumId, coverFile) {
  _s.updateAlbumCoverFile.run(coverFile, vpath, albumId);
}

export function countArtUsage(aaFile) {
  return _s.countArtUsage.get(aaFile).cnt;
}

export function updateFileCue(filepath, vpath, cuepoints) {
  // cuepoints is either a JSON string or '[]' (sentinel = checked, no cue)
  _s.updateCue.run(cuepoints, filepath, vpath);
}

export function updateFileDuration(filepath, vpath, duration) {
  _s.updateDuration.run(duration, filepath, vpath);
}

export function updateFileTechMeta(filepath, vpath, bitrate, sampleRate, channels, bitDepth) {
  const r = _s.updateTechMeta.run(bitrate ?? null, sampleRate ?? null, channels ?? null, bitDepth ?? null, filepath, vpath);
  return r.changes;
}

export function updateFileAlbumVersion(filepath, vpath, albumVersion, albumVersionSource) {
  const ftsCols = 'SELECT rowid, title, artist, album_artist, album, album_version, filepath FROM files WHERE filepath = ? AND vpath = ?';
  const old = db.prepare(ftsCols).get(filepath, vpath);
  const r = _s.updateAlbumVersion.run(albumVersion ?? null, albumVersionSource ?? null, filepath, vpath);
  if (old && (old.album_version ?? null) !== (albumVersion ?? null)) {
    _s.ftsDel.run(old.rowid, old.title ?? null, old.artist ?? null, old.album_artist ?? null, old.album ?? null, old.album_version ?? null, old.filepath);
    _s.ftsInsert.run(old.rowid, old.title ?? null, old.artist ?? null, old.album_artist ?? null, old.album ?? null, albumVersion ?? null, old.filepath);
  }
  return r.changes;
}

export function getFileDuration(filepath) {
  const row = db.prepare('SELECT duration FROM files WHERE filepath = ? LIMIT 1').get(filepath);
  return row?.duration ?? null;
}

export function updateFileTags(filepath, vpath, tags) {
  const fields = [], values = [];
  if ('title'        in tags) { fields.push('title = ?');        values.push(tags.title        ?? null); }
  if ('artist'       in tags) { fields.push('artist = ?');       values.push(tags.artist       ?? null); }
  if ('album_artist' in tags) { fields.push('album_artist = ?'); values.push(tags.album_artist ?? null); }
  if ('album'        in tags) { fields.push('album = ?');        values.push(tags.album        ?? null); }
  if ('year'         in tags) { fields.push('year = ?');         values.push(tags.year         ?? null); }
  if ('genre'        in tags) { fields.push('genre = ?');        values.push(tags.genre        ?? null); }
  if ('track'        in tags) { fields.push('track = ?');        values.push(tags.track        ?? null); }
  if ('disk'         in tags) { fields.push('disk = ?');         values.push(tags.disk         ?? null); }
  if ('artist' in tags || 'album' in tags) {
    const cur = db.prepare('SELECT artist, album FROM files WHERE filepath = ? AND vpath = ?').get(filepath, vpath);
    const a = 'artist' in tags ? (tags.artist ?? null) : (cur?.artist ?? null);
    const b = 'album'  in tags ? (tags.album  ?? null) : (cur?.album  ?? null);
    fields.push('artist_id = ?'); values.push(_makeArtistId(a));
    fields.push('album_id = ?');  values.push(_albumIdFor(vpath, filepath, a, b));
  }
  if (!fields.length) return;
  // Snapshot current FTS values before we overwrite them
  const ftsAffected = 'title' in tags || 'artist' in tags || 'album_artist' in tags || 'album' in tags;
  let ftsOld = null;
  if (ftsAffected) {
    ftsOld = db.prepare('SELECT rowid, title, artist, album_artist, album, album_version, filepath FROM files WHERE filepath = ? AND vpath = ?').get(filepath, vpath);
  }
  values.push(filepath, vpath);
  db.prepare(`UPDATE files SET ${fields.join(', ')} WHERE filepath = ? AND vpath = ?`).run(...values);
  // Keep FTS index in sync: delete old entry, insert updated one
  if (ftsAffected && ftsOld) {
    const updated = db.prepare('SELECT rowid, title, artist, album_artist, album, album_version, filepath FROM files WHERE filepath = ? AND vpath = ?').get(filepath, vpath);
    if (updated) {
      _s.ftsDel.run(ftsOld.rowid, ftsOld.title ?? null, ftsOld.artist ?? null, ftsOld.album_artist ?? null, ftsOld.album ?? null, ftsOld.album_version ?? null, ftsOld.filepath);
      _s.ftsInsert.run(updated.rowid, updated.title ?? null, updated.artist ?? null, updated.album_artist ?? null, updated.album ?? null, updated.album_version ?? null, updated.filepath);
    }
  }
}

export function updateFileModified(filepath, vpath, modifiedMs) {
  db.prepare('UPDATE files SET modified = ? WHERE filepath = ? AND vpath = ?').run(modifiedMs, filepath, vpath);
}

function _toSec(value) {
  if (value === null || value === undefined) return null;
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return null;
  return n >= 1e12 ? Math.floor(n / 1000) : Math.floor(n);
}

function _toEpochMs(value) {
  if (value === null || value === undefined) return null;
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return null;
  return n >= 1e12 ? Math.floor(n) : Math.floor(n * 1000);
}

// sID of a row indexed outside a scan (a file played before the scanner reached
// it). Such rows carry only basic tags, so the next scan parses them fully.
export const ON_DEMAND_SCAN_ID = 'on-demand';

export function insertFile(fileData) {
  // If this hash already exists under a different vpath, inherit that ts so the
  // file doesn't appear as "newly added" just because a new vpath was created.
  let ts = _toSec(fileData.ts);
  if (ts == null) {
    // Safety fallback: when scanner doesn't provide ts (or a future regression
    // drops it), prefer file mtime so old files aren't reclassified as recent.
    ts = _toSec(fileData.modified) ?? Math.floor(Date.now() / 1000);
  }
  if (fileData.hash) {
    const existing = _s.insertFileTs.get(fileData.hash);
    if (existing) { ts = _toSec(existing.ts); }
  }
  const result = _s.insertFileRow.run(
    fileData.title ?? null, fileData.artist ?? null, fileData.albumArtist ?? null, fileData.year ?? null, fileData.album ?? null,
    fileData.filepath, fileData.format ?? null, fileData.track ?? null, fileData.trackOf ?? null, fileData.disk ?? null,
    fileData.modified ?? null, fileData.hash ?? null, fileData.audio_hash ?? null, fileData.aaFile ?? null, fileData.vpath,
    ts, fileData.sID ?? ON_DEMAND_SCAN_ID, fileData.replaygainTrackDb ?? null, fileData.genre ?? null, fileData.cuepoints ?? null,
    fileData.art_source ?? null, fileData.duration ?? null,
    _makeArtistId(fileData.artist), _albumIdFor(fileData.vpath, fileData.filepath, fileData.artist, fileData.album),
    fileData.cover_file ?? null,
    fileData.bitrate ?? null, fileData.sample_rate ?? null, fileData.channels ?? null,
    fileData.album_version ?? null, fileData.album_version_source ?? null, fileData.bit_depth ?? null,
    fileData.bpm ?? null, fileData.musical_key ?? null,
    fileData.bpm_source ?? ((fileData.bpm != null || fileData.musical_key != null) ? 'tag' : null),
    fileData.ab_status ?? null
  );
  const rowId = Number(result.lastInsertRowid);
  const preservedRg = fileData._preserveRgMeasuredTs != null
    ? {
        rg_measured_ts: fileData._preserveRgMeasuredTs,
        rg_measurement_tool: fileData._preserveRgMeasurementTool ?? null,
        rg_integrated_lufs: fileData._preserveRgIntegratedLufs ?? null,
        rg_true_peak_dbfs: fileData._preserveRgTruePeakDbfs ?? null,
        rg_track_gain_db: fileData._preserveRgTrackGainDb ?? null,
        rg_lra: fileData._preserveRgLra ?? null,
        rg_album_gain_db: fileData._preserveRgAlbumGainDb ?? null,
        rg_album_peak_dbfs: fileData._preserveRgAlbumPeakDbfs ?? null,
      }
    : null;
  const inheritedRg = preservedRg
    || (fileData.hash ? _s.rgByHash.get(fileData.hash) : null)
    || (fileData._oldHash ? _s.rgByHash.get(fileData._oldHash) : null);
  if (inheritedRg) {
    _s.restoreInsertedRg.run(
      inheritedRg.rg_measured_ts,
      inheritedRg.rg_measurement_tool ?? null,
      inheritedRg.rg_integrated_lufs ?? null,
      inheritedRg.rg_true_peak_dbfs ?? null,
      inheritedRg.rg_track_gain_db ?? null,
      inheritedRg.rg_lra ?? null,
      inheritedRg.rg_album_gain_db ?? null,
      inheritedRg.rg_album_peak_dbfs ?? null,
      rowId
    );
  }
  _s.ftsInsert.run(rowId, fileData.title ?? null, fileData.artist ?? null, fileData.albumArtist ?? null, fileData.album ?? null, fileData.album_version ?? null, fileData.filepath);
  return { ...fileData, id: rowId };
}

export function removeFileByPath(filepath, vpath) {
  // Delete from FTS before removing the row (we need the old values)
  const old = db.prepare('SELECT rowid, title, artist, album_artist, album, album_version, filepath FROM files WHERE filepath = ? AND vpath = ?').get(filepath, vpath);
  if (old) {
    _s.ftsDel.run(old.rowid, old.title ?? null, old.artist ?? null, old.album_artist ?? null, old.album ?? null, old.album_version ?? null, old.filepath);
  }
  _s.removeByPath.run(filepath, vpath);
}

const HASH_REPAIR_VERSION = 4;
const AUDIO_FEATURES_DROP_VERSION = 5;
const LP_MS_VERSION = 6;

export async function repairLongHashes(folders = config.program?.folders || {}) {
  const rows = db.prepare('SELECT rowid, vpath, filepath, hash FROM files WHERE length(hash) = 64').all();
  let fixed = 0;
  for (const r of rows) {
    const root = folders[r.vpath]?.root;
    if (!root) continue;
    let newHash;
    try {
      const full = resolvePathWithinRoot(root, r.filepath);
      if (!existsSync(full)) continue;
      newHash = await computeFileHash(full);
    } catch { continue; }
    // migrateHash runs first so a UNIQUE(hash, user) conflict leaves the row untouched instead of orphaning its stats.
    try {
      migrateHash(r.hash, newHash);
      db.prepare('UPDATE files SET hash = ? WHERE rowid = ?').run(newHash, r.rowid);
      fixed++;
    } catch (e) {
      console.warn(`[velvet] hash repair failed for ${r.vpath}/${r.filepath}: ${e?.message ?? e}`);
    }
  }
  db.exec(`PRAGMA user_version = ${HASH_REPAIR_VERSION}`);
  if (rows.length) console.log(`[velvet] repaired ${fixed} of ${rows.length} SHA-256 file hashes`);
  return { found: rows.length, fixed };
}

// Migrate user_metadata and play_events rows from oldHash to newHash.
// Called when a file is re-inserted with a new hash (e.g. external tag editor rewrites
// bytes and mtime changes) so play counts, ratings, stars, and play history survive.
export function migrateHash(oldHash, newHash) {
  if (!oldHash || !newHash || oldHash === newHash) return;
  db.prepare('UPDATE user_metadata SET hash = ? WHERE hash = ?').run(newHash, oldHash);
  db.prepare('UPDATE play_events SET file_hash = ? WHERE file_hash = ?').run(newHash, oldHash);
}

export function getLiveArtFilenames() {
  const musicArt = _s.liveArt.all().map(r => r.aaFile);
  // Protect locally-cached radio station logos — only for stations that still exist in the DB.
  // If a station is deleted, its img ref is gone from this query and the cached file
  // will be removed by runOrphanCleanup() after the next completed scan.
  const radioArt = db.prepare(
    "SELECT DISTINCT img FROM radio_stations WHERE img IS NOT NULL AND img NOT LIKE 'http%'"
  ).all().map(r => r.img);
  // Same logic for podcast feed artwork — art for deleted feeds is not protected
  // and will be cleaned up by runOrphanCleanup() after the next completed scan.
  const podcastArt = db.prepare(
    "SELECT DISTINCT img FROM podcast_feeds WHERE img IS NOT NULL AND img NOT LIKE 'http%'"
  ).all().map(r => r.img);
  return musicArt.concat(radioArt, podcastArt);
}

export function getLiveHashes() {
  return _s.liveHashes.all().map(r => r.hash);
}

export function getStaleFileHashes(vpath, scanId) {
  return _s.staleHashes.all(vpath, scanId).map(r => r.hash);
}

export function removeStaleFiles(vpath, scanId) {
  _s.removeStale.run(vpath, scanId);
  // Rebuild FTS after bulk delete — individual ftsDel on 10K+ rows would be slow
  _s.ftsRebuild.run();
}

/**
 * Clear all sID values for a vpath before starting a fresh scan.
 * This ensures that files not reached by the new scan (sID stays NULL)
 * are correctly identified as stale and pruned at finish-scan time.
 * Only call this for a FRESH scan — never for a resume.
 */
export function clearScanIds(vpath) {
  _s.clearScanIds.run(vpath, ON_DEMAND_SCAN_ID);
}

export function removeFilesByVpath(vpath) {
  db.prepare('DELETE FROM files WHERE vpath = ?').run(vpath);
  _s.ftsRebuild.run();
}

// Exact folder names are swapped only under keys that hold folder names (a genre
// can share a folder's name); "Old/..." paths are swapped everywhere.
function _swapVpath(v, from, to, exact) {
  if (typeof v === 'string') {
    if (exact && v === from) return to;
    return v.startsWith(from + '/') ? to + v.slice(from.length) : v;
  }
  if (Array.isArray(v)) return v.map(x => _swapVpath(x, from, to, exact));
  if (v && typeof v === 'object') {
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [_swapVpath(k, from, to, false), _swapVpath(x, from, to, exact || /vpath/i.test(k))]));
  }
  return v;
}
function _swapVpathText(text, from, to, exact) {
  let parsed;
  try { parsed = JSON.parse(text); } catch { return _swapVpath(text, from, to, exact); }
  if (!parsed || typeof parsed !== 'object') return text;
  return JSON.stringify(_swapVpath(parsed, from, to, exact));
}
function _swapVpathPrefs(text, from, to) {
  const prefs = JSON.parse(text);
  for (const [k, v] of Object.entries(prefs)) {
    if (typeof v === 'string') prefs[k] = _swapVpathText(v, from, to, /vpath/i.test(k));
  }
  return JSON.stringify(prefs);
}

function _rewriteRows(table, col, from, rewrite) {
  const upd = db.prepare(`UPDATE ${table} SET ${col} = ? WHERE rowid = ?`);
  for (const r of db.prepare(`SELECT rowid AS rid, ${col} AS v FROM ${table} WHERE instr(${col}, ?) > 0`).all(from)) {
    const next = rewrite(r.v);
    if (next !== r.v) upd.run(next, r.rid);
  }
}

export function renameVpath(from, to) {
  const tables = new Set(db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all().map(r => r.name));
  const n = from.length;
  const jsonCols = [
    ['shared_playlists', 'playlist', false], ['user_settings', 'queue', false], ['smart_playlists', 'filters', false],
    ['sp_generated_playlists', 'tracks', false], ['artists_normalized', 'vpaths_json', true],
  ];
  db.exec('BEGIN');
  try {
    for (const t of ['files', 'folders', 'scan_errors', 'scan_runs', 'radio_schedules', 'album_art_workshop', 'album_art_shelf', 'ai_library_notes']) {
      if (tables.has(t)) db.prepare(`UPDATE ${t} SET vpath = ? WHERE vpath = ?`).run(to, from);
    }
    db.prepare('UPDATE playlists SET filepath = ? || substr(filepath, ?) WHERE substr(filepath, 1, ?) = ?').run(to + '/', n + 2, n + 1, from + '/');
    if (tables.has('ai_library_notes')) db.prepare('UPDATE ai_library_notes SET key = ? || substr(key, ?) WHERE substr(key, 1, ?) = ?').run(to + '/', n + 2, n + 1, from + '/');
    if (tables.has('album_art_workshop')) db.prepare('UPDATE album_art_workshop SET album_key = ? || substr(album_key, ?) WHERE substr(album_key, 1, ?) = ?').run(to + '|', n + 2, n + 1, from + '|');
    for (const [t, col, exact] of jsonCols) {
      if (tables.has(t)) _rewriteRows(t, col, from, v => _swapVpathText(v, from, to, exact));
    }
    _rewriteRows('user_settings', 'prefs', from, v => _swapVpathPrefs(v, from, to));
    db.exec('COMMIT');
  } catch (e) { db.exec('ROLLBACK'); throw e; }
}

export function removeFilesByPrefix(vpath, prefix) {
  const escaped = prefix.replaceAll(/[%_\\]/g, String.raw`\$&`);
  db.prepare(String.raw`DELETE FROM files WHERE vpath = ? AND filepath LIKE ? ESCAPE '\'`).run(vpath, escaped + '%');
  _s.ftsRebuild.run();
}

export function countFilesByVpath(vpath) {
  const row = db.prepare('SELECT COUNT(*) AS cnt FROM files WHERE vpath = ?').get(vpath);
  return row.cnt;
}

export function countFilesByScanId(vpath, scanId) {
  const row = db.prepare('SELECT COUNT(*) AS cnt FROM files WHERE vpath = ? AND sID = ?').get(vpath, scanId);
  return row.cnt;
}

export function countFilesByVpaths(vpaths, includeFilepathPrefixes) {
  if (!vpaths || vpaths.length === 0) return 0;
  const vIn = inClause('vpath', vpaths);
  const ip = includePrefixClauses(includeFilepathPrefixes);
  return db.prepare(`SELECT COUNT(*) AS cnt FROM files WHERE ${vIn.sql}${ip.sql}`).get(...vIn.params, ...ip.params).cnt;
}

export function recordCompletedScan(vpath, scanId, scanStartTs, finishedAtSec) {
  _s.insertScanRun.run(scanId || null, vpath, _toSec(scanStartTs), _toSec(finishedAtSec) || Math.floor(Date.now() / 1000));
}

export function getLastScannedMs() {
  const row = _s.getLastScanRun.get();
  return _toEpochMs(row?.ts);
}

/**
 * Count distinct albums (by album_id) across one or more albumsOnly sources.
 * Each source has { dbVpath, prefix } — prefix may be null (entire vpath).
 */
function _sourcesWhere(sources) {
  const parts = [];
  const params = [];
  for (const src of sources) {
    if (src.prefix) {
      parts.push(String.raw`(vpath = ? AND filepath LIKE ? ESCAPE '\')`);
      params.push(src.dbVpath, src.prefix.replaceAll(/[%_\\]/g, String.raw`\$&`) + '%');
    } else {
      parts.push('vpath = ?');
      params.push(src.dbVpath);
    }
  }
  return { sql: `(${parts.join(' OR ')})`, params };
}

export function countAlbumsForSources(sources) {
  if (!Array.isArray(sources) || sources.length === 0) return 0;
  const where = _sourcesWhere(sources);
  return db.prepare(`SELECT COUNT(DISTINCT album_id) AS cnt FROM files WHERE ${where.sql} AND album_id IS NOT NULL`).get(...where.params).cnt;
}

export function getStats() {

  const totalFiles      = db.prepare('SELECT COUNT(*) AS cnt FROM files').get().cnt;
  const totalArtists    = db.prepare("SELECT COUNT(DISTINCT artist) AS cnt FROM files WHERE artist IS NOT NULL AND artist != ''").get().cnt;
  const totalAlbums     = db.prepare("SELECT COUNT(DISTINCT album) AS cnt FROM files WHERE album IS NOT NULL AND album != ''").get().cnt;
  const totalGenres     = db.prepare("SELECT COUNT(DISTINCT genre) AS cnt FROM files WHERE genre IS NOT NULL AND genre != ''").get().cnt;

  // Collapse 11 scalar aggregate queries into one conditional-aggregate pass.
  const nowSec = Math.floor(Date.now() / 1000);
  const agg = db.prepare(`
    SELECT
      COUNT(*) FILTER (WHERE aaFile IS NOT NULL AND aaFile != '')                                                 AS withArt,
      COUNT(*) FILTER (WHERE art_source = 'discogs')                                                             AS artFromDiscogs,
      COUNT(*) FILTER (WHERE art_source = 'deezer')                                                              AS artFromDeezer,
      COUNT(*) FILTER (WHERE art_source = 'embedded')                                                            AS artEmbedded,
      COUNT(*) FILTER (WHERE art_source = 'directory')                                                           AS artFromDirectory,
      COUNT(*) FILTER (WHERE replaygainTrackDb IS NOT NULL)                                                      AS withReplaygain,
      COUNT(*) FILTER (WHERE cuepoints IS NOT NULL AND cuepoints != '[]')                                        AS withCue,
      COUNT(*) FILTER (WHERE cuepoints IS NULL)                                                                   AS cueUnchecked,
      MIN(CASE WHEN year >= 1900 AND year <= 2030 THEN year END)                                                 AS oldestYear,
      MAX(CASE WHEN year >= 1900 AND year <= 2030 THEN year END)                                                 AS newestYear,
      SUM(CASE WHEN duration IS NOT NULL THEN duration END)                                                      AS totalDuration,
      COUNT(*) FILTER (WHERE (CASE WHEN ts >= 1000000000000 THEN CAST(ts/1000 AS INT) ELSE ts END) >= ?)        AS last7Days,
      COUNT(*) FILTER (WHERE (CASE WHEN ts >= 1000000000000 THEN CAST(ts/1000 AS INT) ELSE ts END) >= ?)        AS last30Days
    FROM files
  `).get(nowSec - 7 * 86400, nowSec - 30 * 86400);

  const withArt          = agg.withArt;
  const artFromDiscogs   = agg.artFromDiscogs;
  const artFromDeezer    = agg.artFromDeezer;
  const artUserPicked    = artFromDiscogs + artFromDeezer;
  const artEmbedded      = agg.artEmbedded;
  const artFromDirectory = agg.artFromDirectory;
  const withReplaygain   = agg.withReplaygain;
  const withCue          = agg.withCue;
  const cueUnchecked     = agg.cueUnchecked;
  const last7Days        = agg.last7Days;
  const last30Days       = agg.last30Days;
  const totalDurationSec = agg.totalDuration ? Math.round(agg.totalDuration) : 0;

  const newestTsRow = _s.getLastScanRun.get();

  const formats = db.prepare(
    'SELECT LOWER(TRIM(format)) AS format, COUNT(*) AS cnt FROM files WHERE format IS NOT NULL AND TRIM(format) != \'\' GROUP BY LOWER(TRIM(format)) ORDER BY cnt DESC'
  ).all();

  const perVpath = db.prepare(
    'SELECT vpath, COUNT(*) AS cnt FROM files GROUP BY vpath ORDER BY cnt DESC'
  ).all();

  const topArtists = db.prepare(
    "SELECT artist, COUNT(*) AS cnt FROM files WHERE artist IS NOT NULL AND artist != '' GROUP BY artist ORDER BY cnt DESC LIMIT 5"
  ).all();

  const topGenres = db.prepare(
    "SELECT genre, COUNT(*) AS cnt FROM files WHERE genre IS NOT NULL AND genre != '' GROUP BY genre ORDER BY cnt DESC LIMIT 5"
  ).all();

  const decadeRows = db.prepare(
    'SELECT (year / 10 * 10) AS decade, COUNT(*) AS cnt FROM files WHERE year >= 1900 AND year <= 2030 GROUP BY decade ORDER BY decade'
  ).all();

  return {
    totalFiles,
    totalArtists,
    totalAlbums,
    totalGenres,
    withArt,
    withoutArt: totalFiles - withArt,
    artFromDiscogs,
    artFromDeezer,
    artUserPicked,
    artEmbedded,
    artFromDirectory,
    withReplaygain,
    withCue,
    cueUnchecked,
    oldestYear:  agg.oldestYear  || null,
    newestYear:  agg.newestYear  || null,
    lastScannedTs: _toEpochMs(newestTsRow.ts),
    addedLast7Days:  last7Days,
    addedLast30Days: last30Days,
    formats,
    perVpath,
    topArtists,
    topGenres,
    decades: decadeRows,
    totalDurationSec,
  };
}

// Metadata Queries
export function getFileWithMetadata(filepath, vpath, username) {
  const row = _s.getFileWithMeta.get(username, filepath, vpath);

  if (!row) { return null; }
  return mapFileRow(row);
}

function mapFileRow(row) {
  return {
    ...row,
    'replaygain-track-db': row.replaygainTrackDb
  };
}

export function getArtists(vpaths, ignoreVPaths, excludeFilepathPrefixes, includeFilepathPrefixes) {
  const filtered = vpathFilter(vpaths, ignoreVPaths);
  if (filtered.length === 0) { return []; }
  const vIn = inClause('vpath', filtered);
  const ep = excludePrefixClauses(excludeFilepathPrefixes);
  const ip = includePrefixClauses(includeFilepathPrefixes);
  const rows = db.prepare(`SELECT DISTINCT artist FROM files WHERE ${vIn.sql}${ep.sql}${ip.sql} AND artist IS NOT NULL ORDER BY artist COLLATE NOCASE`).all(...vIn.params, ...ep.params, ...ip.params);
  return rows.map(r => r.artist);
}

// Multi-artist variant of getArtistAlbums — accepts an array of raw artist
// tag values and fetches all albums in a single SQL query using artist IN (...).
// Used from the normalized-artist search path to avoid N parallel HTTP calls.
// Strip trailing /CD1, /Disc 2, /Side A etc. so multi-disc albums group as one.
// rtrim() in SQL produces a trailing slash on the dir value, so strip that too.
function _normaliseAlbumDir(dir) {
  return (dir || '').replace(/[/\\]$/, '').replace(/[/\\](cd|disc|disk|side)\s*\d+\s*$/i, '');
}

// Returns raw file rows for an artist, excluding albumsOnly prefixes.
// Used by the Artists2 "Songs" section.  The caller is responsible for
// applying the albumsOnly exclusion via excludeFilepathPrefixes.
export function getArtistFolderSongs(artists, vpaths, username, ignoreVPaths, excludeFilepathPrefixes) {
  if (!Array.isArray(artists) || artists.length === 0) return [];
  const filtered = vpathFilter(vpaths, ignoreVPaths);
  if (filtered.length === 0) return [];
  const vIn = inClause('f.vpath', filtered);
  const ep  = excludePrefixClauses(excludeFilepathPrefixes, 'f.vpath', 'f.filepath');
  const artistList = artists.map(String);
  const placeholders = artistList.map(() => '?').join(',');
  const rows = db.prepare(`
    SELECT f.rowid AS id, f.*, um.rating
    FROM files f
    LEFT JOIN user_metadata um ON f.hash = um.hash AND um.user = ?
    WHERE ${vIn.sql}${ep.sql}
      AND COALESCE(f.album_artist, f.artist) IN (${placeholders})
    ORDER BY f.filepath
  `).all(username, ...vIn.params, ...ep.params, ...artistList);
  return rows.map(mapFileRow);
}

export function getArtistAlbumsMulti(artists, vpaths, ignoreVPaths, excludeFilepathPrefixes, includeFilepathPrefixes) {
  if (!Array.isArray(artists) || artists.length === 0) return [];
  const filtered = vpathFilter(vpaths, ignoreVPaths);
  if (filtered.length === 0) return [];
  const vIn = inClause('vpath', filtered);
  const ep  = excludePrefixClauses(excludeFilepathPrefixes);
  const ip  = includePrefixClauses(includeFilepathPrefixes);
  const artistList = artists.map(String);
  const placeholders = artistList.map(() => '?').join(',');

  const baseSelect = `
    SELECT album AS name, MAX(year) AS year,
      MAX(aaFile) AS album_art_file,
      MAX(cover_file) AS cover_file,
      MAX(album_version) AS album_version,
      rtrim(filepath, replace(filepath, '/', '')) AS dir
    FROM files
    WHERE ${vIn.sql}${ep.sql}${ip.sql}`;
  const baseParams = [...vIn.params, ...ep.params, ...ip.params];

  // Pass 1: albums where this artist is directly credited (artist or album_artist)
  const pass1 = db.prepare(`${baseSelect} AND COALESCE(album_artist, artist) IN (${placeholders})
    GROUP BY album, rtrim(filepath, replace(filepath, '/', ''))
    ORDER BY MAX(year) DESC, album COLLATE NOCASE
  `).all(...baseParams, ...artistList);

  // Pass 2: sibling discs under the same MULTI-DISC parent folder not caught by pass 1.
  // Only runs for dirs where a CD/Disc sub-folder was stripped by _normaliseAlbumDir.
  // This is intentionally narrow — it handles multi-disc CUE sets where some discs
  // carry a different artist tag (e.g. disc 3+4 of a Barry White set tagged
  // "Love Unlimited Orchestra"). Flat album folders (compilations, singles) are
  // deliberately excluded to avoid polluting results with hundreds of unrelated tracks.
  const normDirSet = new Set();
  for (const r of pass1) {
    const rawDir0 = (r.dir || '').replace(/[/\\]+$/, '');
    const nd0 = _normaliseAlbumDir(r.dir);
    if (nd0 !== rawDir0) normDirSet.add(nd0); // Only multi-disc album parent dirs
  }
  let allRows = pass1;
  if (normDirSet.size > 0) {
    const ndArr = [...normDirSet];
    const likeClauses = ndArr.map(() => 'filepath LIKE ?').join(' OR ');
    const likeParams  = ndArr.map(nd => nd + '/%');
    const pass2 = db.prepare(`${baseSelect}
      AND NOT (COALESCE(album_artist, artist) IN (${placeholders})) AND (${likeClauses})
      GROUP BY album, rtrim(filepath, replace(filepath, '/', ''))
    `).all(...baseParams, ...artistList, ...likeParams);
    if (pass2.length) allRows = [...pass1, ...pass2];
  }

  // Dedup strategy:
  // • Multi-disc albums (disc sub-folder was stripped by _normaliseAlbumDir) → dedup
  //   by normDir alone so all disc files collapse into one card regardless of their
  //   individual album tags.  Pass 1 rows sort first so the correctly-credited disc
  //   provides the display name.
  // • Flat albums (no disc sub-folder) → keep the old (album, normDir) key so two
  //   different albums that happen to share a parent folder stay separate.
  const albums = [], store = {};
  for (const row of allRows) {
    const nd = _normaliseAlbumDir(row.dir);
    const rawDir = (row.dir || '').replace(/[/\\]+$/, '');
    const isMultiDisc = nd !== rawDir;
    let key;
    if (isMultiDisc) {
      key = nd;
    } else if (row.name === null) {
      key = 'null\x00' + nd;
    } else {
      key = row.name + '\x00' + nd;
    }
    if (!store[key]) {
      albums.push({ name: row.name, year: row.year, album_art_file: row.album_art_file || null, album_version: row.album_version || null, dir: row.dir || '', normDir: nd });
      store[key] = true;
    }
  }
  return albums;
}

export function getArtistAlbums(artist, vpaths, ignoreVPaths, excludeFilepathPrefixes, includeFilepathPrefixes) {
  const filtered = vpathFilter(vpaths, ignoreVPaths);
  if (filtered.length === 0) { return []; }
  const vIn = inClause('vpath', filtered);
  const ep = excludePrefixClauses(excludeFilepathPrefixes);
  const ip = includePrefixClauses(includeFilepathPrefixes);
  const rows = db.prepare(`
    SELECT album AS name, MAX(year) AS year,
      MAX(aaFile) AS album_art_file,
      MAX(cover_file) AS cover_file,
      MAX(album_version) AS album_version,
      rtrim(filepath, replace(filepath, '/', '')) AS dir
    FROM files
    WHERE ${vIn.sql}${ep.sql}${ip.sql} AND COALESCE(album_artist, artist) = ?
    GROUP BY album, rtrim(filepath, replace(filepath, '/', ''))
    ORDER BY MAX(year) DESC, album COLLATE NOCASE
  `).all(...vIn.params, ...ep.params, ...ip.params, String(artist));

  const albums = [];
  const store = {};
  for (const row of rows) {
    if (row.name === null) {
      const key = 'null\x00' + _normaliseAlbumDir(row.dir);
      if (!store[key]) { albums.push({ name: null, year: null, album_art_file: row.album_art_file || null, album_version: null }); store[key] = true; }
    } else {
      const key = row.name + '\x00' + _normaliseAlbumDir(row.dir);
      if (!store[key]) {
        albums.push({ name: row.name, year: row.year, album_art_file: row.album_art_file || null, album_version: row.album_version || null });
        store[key] = true;
      }
    }
  }
  return albums;
}

export function getAlbums(vpaths, ignoreVPaths, excludeFilepathPrefixes, includeFilepathPrefixes) {
  const filtered = vpathFilter(vpaths, ignoreVPaths);
  if (filtered.length === 0) { return []; }
  const vIn = inClause('vpath', filtered);
  const ep = excludePrefixClauses(excludeFilepathPrefixes);
  const ip = includePrefixClauses(includeFilepathPrefixes);
  const rows = db.prepare(`
    SELECT album AS name, MAX(aaFile) AS album_art_file, MAX(year) AS year,
      MAX(album_version) AS album_version,
      rtrim(filepath, replace(filepath, '/', '')) AS dir
    FROM files
    WHERE ${vIn.sql}${ep.sql}${ip.sql} AND album IS NOT NULL
    GROUP BY album, rtrim(filepath, replace(filepath, '/', ''))
    ORDER BY album COLLATE NOCASE
  `).all(...vIn.params, ...ep.params, ...ip.params);

  const albums = [];
  const store = {};
  for (const row of rows) {
    const key = row.name + '\x00' + _normaliseAlbumDir(row.dir);
    if (!store[key]) {
      albums.push({ name: row.name, album_art_file: row.album_art_file, year: row.year, album_version: row.album_version || null });
      store[key] = true;
    }
  }
  return albums;
}

export function getFilesForAlbumsBrowse(sources) {
  // sources: array of { vpath, prefix } where prefix may be null (root vpath — include all)
  if (!sources || sources.length === 0) return [];
  const clauses = sources.map(s =>
    s.prefix
      ? `(vpath = ? AND filepath LIKE ?)`
      : `(vpath = ?)`
  );
  const params = [];
  for (const s of sources) {
    params.push(s.vpath);
    if (s.prefix) params.push(s.prefix.replace(/\/$/, '') + '/%');
  }
  return db.prepare(
    `SELECT filepath, title, artist, album_artist, album, track, disk, year, duration, aaFile, vpath, cuepoints, cover_file, album_version
     FROM files WHERE ${clauses.join(' OR ')}`
  ).all(...params);
}

export function getAlbumSongs(album, vpaths, username, opts) {
  const filtered = vpathFilter(vpaths, opts.ignoreVPaths);
  if (filtered.length === 0) { return []; }
  const vIn = inClause('f.vpath', filtered);
  const ep  = excludePrefixClauses(opts.excludeFilepathPrefixes, 'f.vpath', 'f.filepath');
  const ip  = includePrefixClauses(opts.includeFilepathPrefixes, 'f.vpath', 'f.filepath');

  let sql = `
    SELECT f.rowid AS id, f.*, um.rating
    FROM files f
    LEFT JOIN user_metadata um ON f.hash = um.hash AND um.user = ?
    WHERE ${vIn.sql}${ep.sql}${ip.sql}
  `;
  const params = [username, ...vIn.params, ...ep.params, ...ip.params];

  if (!opts.folderOnly) {
    // folderOnly: skip ALL album/artist filters — albumDir alone defines the folder.
    // This handles Various Artists, multi-album folders, and same-named albums in different dirs.
    if (album === null) {
      sql += ' AND f.album IS NULL';
    } else {
      sql += ' AND f.album = ?';
      params.push(album);
    }

    if (opts.artists && Array.isArray(opts.artists) && opts.artists.length) {
      // Use COALESCE so CUE-based albums where artist=null but album_artist is set still match
      const aIn = inClause('COALESCE(f.album_artist, f.artist)', opts.artists.map(String));
      sql += ` AND ${aIn.sql}`;
      params.push(...aIn.params);
    } else if (opts.artist) {
      sql += ' AND COALESCE(f.album_artist, f.artist) = ?';
      params.push(opts.artist);
    }
  }

  if (opts.year) {
    sql += ' AND f.year = ?';
    params.push(Number(opts.year));
  }

  // Directory-based filter: when albumDir is provided, restrict to that folder.
  // This is critical for albums whose album tag is generic (e.g. "Catalogue") —
  // the dir uniquely identifies the physical release folder in the library.
  // normDir is the normalised dir (disc sub-folders collapsed) so multi-disc
  // albums like "Album/CD 1" and "Album/CD 2" both fall under "Album".
  if (opts.albumDir) {
    const dirPrefix = opts.albumDir.replace(/\/$/, '') + '/';
    sql += ' AND f.filepath LIKE ?';
    params.push(dirPrefix + '%');
  }

  sql += ' ORDER BY f.disk, f.track, f.filepath';

  const rows = db.prepare(sql).all(...params);
  return rows.map(mapFileRow);
}

// Escape a raw search term for use in an FTS5 MATCH expression.
// Double-quotes inside the term are escaped by doubling them.
function escapeFts(term) { return String(term).replaceAll('"', '""'); }

function normalizeSearchLimit(limit, fallback = 800) {
  const n = Number.parseInt(limit, 10);
  if (Number.isNaN(n)) return fallback;
  return Math.max(1, Math.min(5000, n));
}

// Sanitize raw user input for FTS5 trigram queries:
// trigram doesn't use operators, but strip characters that could cause issues.
function sanitizeTrigram(raw) {
  // Wrap in double-quotes to form a phrase/literal query.
  // This prevents FTS5 syntax errors on names containing . ( ) * - etc.
  // Any literal " inside the input is escaped by doubling (FTS5 convention).
  const cleaned = String(raw).replaceAll(/\s+/g, ' ').trim();
  if (cleaned.length < 3) return ''; // trigram needs at least 3 chars
  return '"' + cleaned.replaceAll('"', '""') + '"';
}

// ── Folder search ─────────────────────────────────────────────────────────
// Searches folder names using the trigram FTS index.
// Returns folders the user has access to, ranked by match quality.
// Each result includes enough info for the frontend to open the file browser.
export function searchFolders(query, vpaths, ignoreVPaths) {
  if (!query?.trim()) return [];
  const filtered = vpathFilter(vpaths, ignoreVPaths);
  if (filtered.length === 0) return [];

  const q = sanitizeTrigram(query);
  if (!q) return []; // trigram needs at least 3 chars

  const vIn = inClause('f.vpath', filtered);
  const sql = `SELECT f.id, f.vpath, f.dirpath, f.folder_name
    FROM folders f
    JOIN fts_folders ft ON f.id = ft.rowid
    WHERE ${vIn.sql}
    AND fts_folders MATCH ?
    ORDER BY rank`;
  const rows = _prepare(sql).all(...vIn.params, q);
  return rows;
}

// ── Normalized artist search ───────────────────────────────────────────────
// Searches the normalized artist index using trigram FTS.
// Returns artist_clean (display name) + artist_raw_variants[] (all raw tag
// values that normalize to this name) — the variants are needed by the
// frontend to query artist-albums across all maltagged variants at once.
export function searchArtistsNormalized(query, vpaths, ignoreVPaths) {
  if (!query?.trim()) return [];

  const q = sanitizeTrigram(query);
  if (!q) return [];

  // Compute the set of vpaths the user is allowed to see
  let filteredVpaths = null;
  if (Array.isArray(vpaths)) {
    filteredVpaths = vpathFilter(vpaths, ignoreVPaths);
    if (filteredVpaths.length === 0) return [];
  }

  // Uses cached prepared statement — static SQL, no dynamic parts.
  const rows = _s.searchArtists.all(q);

  return rows
    .filter(r => {
      if (!filteredVpaths) return true;
      try {
        const artistVpaths = JSON.parse(r.vpaths_json || '[]');
        return artistVpaths.some(v => filteredVpaths.includes(v));
      } catch { return true; }
    })
    .map(r => ({
      name:     r.artist_clean,
      variants: (() => { try { return JSON.parse(r.artist_raw_variants); } catch { return [r.artist_clean]; } })(),
    }));
}

// ── Artist browse / profile ───────────────────────────────────────────────

// Returns a Set of lowercase artist_clean values that have at least one file
// within the given includeFilepathPrefixes, or null if no filter is needed.
// Used to restrict Artists menu for child-only users.
function _artistsInPrefixes(includeFilepathPrefixes) {
  if (!Array.isArray(includeFilepathPrefixes) || includeFilepathPrefixes.length === 0) return null;

  // Step 1: collect raw artist/album_artist strings from files in the allowed prefixes.
  // This query uses the files index and is fast.
  const rawArtists = new Set();
  for (const { vpath, prefix } of includeFilepathPrefixes) {
    const escaped = prefix.replaceAll(/[%_\\]/g, String.raw`\$&`) + '%';
    const rows = db.prepare(String.raw`
      SELECT DISTINCT artist AS a FROM files WHERE vpath = ? AND filepath LIKE ? ESCAPE '\'
        AND artist IS NOT NULL
      UNION
      SELECT DISTINCT album_artist AS a FROM files WHERE vpath = ? AND filepath LIKE ? ESCAPE '\'
        AND album_artist IS NOT NULL
    `).all(vpath, escaped, vpath, escaped);
    for (const r of rows) if (r.a) rawArtists.add(r.a.toLowerCase());
  }
  if (rawArtists.size === 0) return new Set();

  // Step 2: map raw artist strings to artist_clean via artists_normalized in JS.
  // Avoids a slow json_each JOIN; each artist row has ~2-3 variants → O(n) JS set lookups.
  const anRows = db.prepare(
    "SELECT artist_clean, artist_raw_variants FROM artists_normalized WHERE artist_clean != ''"
  ).all();
  const allowed = new Set();
  for (const row of anRows) {
    try {
      const variants = JSON.parse(row.artist_raw_variants);
      if (variants.some(v => rawArtists.has(String(v).toLowerCase()))) {
        allowed.add(row.artist_clean.toLowerCase());
      }
    } catch { /* malformed JSON — skip */ }
  }
  return allowed;
}

// Returns artists starting with a given letter (or '0' for all digit-starting names).
// Uses precomputed song_count — no join with files needed.
export function getArtistsByLetter(letter, includeFilepathPrefixes) {
  let rows;
  if (letter === '0') {
    rows = db.prepare(
      "SELECT * FROM artists_normalized WHERE artist_clean != '' AND artist_clean GLOB '[0-9]*' ORDER BY sort_name COLLATE NOCASE, artist_clean COLLATE NOCASE"
    ).all();
  } else {
    const l = letter.toUpperCase();
    rows = db.prepare(
      "SELECT * FROM artists_normalized WHERE artist_clean != '' AND upper(substr(artist_clean,1,1)) = ? ORDER BY sort_name COLLATE NOCASE, artist_clean COLLATE NOCASE"
    ).all(l);
  }
  // For child-only users restrict to artists that have files in the allowed prefix.
  const allowed = _artistsInPrefixes(includeFilepathPrefixes);
  return rows
    .filter(r => !allowed || allowed.has(r.artist_clean.toLowerCase()))
    .map(r => ({
      artistKey:    r.artist_clean.toLowerCase(),
      canonicalName: r.artist_clean,
      imageFile:    r.image_file || null,
      hasBio:       !!r.bio,
      songCount:    r.song_count || 0,
      rawVariants:  (() => { try { return JSON.parse(r.artist_raw_variants); } catch { return [r.artist_clean]; } })(),
    }));
}

// Returns home-page artist stats:
//   topArtists  — top 20 by song_count
//   recentArtists — up to 10 most recently played (from play_events + files join)
//   totalCount  — total number of distinct artists
export function getArtistHomeStats(includeFilepathPrefixes) {
  // For child-only users, compute the allowed artist set once and apply everywhere.
  const allowed = _artistsInPrefixes(includeFilepathPrefixes);

  const totalRow = allowed
    ? { c: allowed.size }
    : db.prepare("SELECT COUNT(*) AS c FROM artists_normalized WHERE artist_clean != ''").get();
  const totalCount = totalRow ? totalRow.c : 0;

  const topRows = db.prepare(
    "SELECT artist_clean, image_file, bio, song_count, artist_raw_variants FROM artists_normalized WHERE artist_clean != '' ORDER BY song_count DESC LIMIT 20"
  ).all();

  const topArtists = topRows
    .filter(r => !allowed || allowed.has(r.artist_clean.toLowerCase()))
    .map(r => ({
      artistKey:    r.artist_clean.toLowerCase(),
      canonicalName: r.artist_clean,
      imageFile:    r.image_file || null,
      hasBio:       !!r.bio,
      songCount:    r.song_count || 0,
      rawVariants:  (() => { try { return JSON.parse(r.artist_raw_variants); } catch { return [r.artist_clean]; } })(),
    }));

  // Most played: aggregate play_events by raw file artist first, then map to canonical groups.
  const playedRawRows = db.prepare(`
    SELECT f.artist AS raw_artist, COUNT(*) AS plays
    FROM play_events pe
    JOIN files f ON f.hash = pe.file_hash
    WHERE f.artist IS NOT NULL AND f.artist != ''
    GROUP BY f.artist
    ORDER BY plays DESC
    LIMIT 500
  `).all();

  // Recent: join last N play_events with files to get the artist, deduplicated
  const recentRows = db.prepare(`
    SELECT DISTINCT f.artist
    FROM play_events pe
    JOIN files f ON f.hash = pe.file_hash
    WHERE f.artist IS NOT NULL AND f.artist != ''
    ORDER BY pe.started_at DESC
    LIMIT 50
  `).all();

  // Resolve ALL raw artist names in ONE CTE query instead of N individual lookups.
  // Collect unique raw artist values needed across both played and recent lists.
  const allRawArtists = [...new Set([
    ...playedRawRows.map(r => r.raw_artist),
    ...recentRows.map(r => r.artist),
  ])];

  // variantMap: rawArtist -> { artist_clean, image_file, bio, song_count, artist_raw_variants }
  const variantMap = new Map();
  if (allRawArtists.length > 0) {
    // SQLite default max params = 999; cap to stay safe
    const safeList = allRawArtists.slice(0, 900);
    const placeholders = safeList.map(() => '?').join(',');
    const cteRows = db.prepare(`
      WITH expanded AS (
        SELECT an.artist_clean, an.image_file, an.bio, an.song_count, an.artist_raw_variants,
               je.value AS raw_variant
        FROM artists_normalized an, json_each(an.artist_raw_variants) AS je
        WHERE an.artist_clean != ''
      )
      SELECT raw_variant, artist_clean, image_file, bio, song_count, artist_raw_variants
      FROM expanded
      WHERE raw_variant IN (${placeholders})
    `).all(...safeList);
    for (const row of cteRows) {
      variantMap.set(row.raw_variant, row);
    }
  }

  const playByCanonical = new Map();
  for (const row of playedRawRows) {
    const anRow = variantMap.get(row.raw_artist);
    if (!anRow) continue;
    const key = anRow.artist_clean.toLowerCase();
    if (allowed && !allowed.has(key)) continue;
    const prev = playByCanonical.get(key);
    if (prev) {
      prev.playCount += Number(row.plays || 0);
      continue;
    }
    playByCanonical.set(key, {
      artistKey: key,
      canonicalName: anRow.artist_clean,
      imageFile: anRow.image_file || null,
      hasBio: !!anRow.bio,
      songCount: anRow.song_count || 0,
      playCount: Number(row.plays || 0),
      rawVariants: (() => { try { return JSON.parse(anRow.artist_raw_variants); } catch { return [anRow.artist_clean]; } })(),
    });
  }

  const mostPlayedArtists = Array.from(playByCanonical.values())
    .sort((a, b) => (b.playCount - a.playCount) || a.canonicalName.localeCompare(b.canonicalName))
    .slice(0, 20);

  // Map each raw artist to its canonical group
  const recentArtists = [];
  const seen = new Set();
  for (const row of recentRows) {
    const anRow = variantMap.get(row.artist);
    if (!anRow) continue;
    const key = anRow.artist_clean.toLowerCase();
    if (seen.has(key)) continue;
    if (allowed && !allowed.has(key)) continue;
    seen.add(key);
    recentArtists.push({
      artistKey:    key,
      canonicalName: anRow.artist_clean,
      imageFile:    anRow.image_file || null,
      hasBio:       !!anRow.bio,
      songCount:    anRow.song_count || 0,
      rawVariants:  (() => { try { return JSON.parse(anRow.artist_raw_variants); } catch { return [anRow.artist_clean]; } })(),
    });
    if (recentArtists.length >= 10) break;
  }

  return { totalCount, topArtists, recentArtists, mostPlayedArtists };
}

// Returns the full profile row for one artist by its artist_clean (case-insensitive).
// Returns null if not found.
export function getArtistRow(artistClean) {
  const row = db.prepare(
    "SELECT * FROM artists_normalized WHERE lower(artist_clean) = lower(?)"
  ).get(artistClean);
  if (!row) return null;
  return {
    artistKey:    row.artist_clean.toLowerCase(),
    canonicalName: row.artist_clean,
    bio:          row.bio || null,
    imageFile:    row.image_file || null,
    imageSource:  row.image_source || null,
    fanartFile:   row.fanart_file || null,
    genre:        row.genre || null,
    country:      row.country || null,
    formedYear:   row.formed_year || null,
    lastFetched:  row.last_fetched || null,
    nameOverride: row.name_override || 0,
    songCount:    row.song_count || 0,
    mbid:         row.mbid || null,
    rawVariants:  (() => { try { return JSON.parse(row.artist_raw_variants); } catch { return [row.artist_clean]; } })(),
  };
}

/**
 * Find an artist row by either canonical name OR any raw variant tag value.
 * Used by the Playing Now image endpoint to resolve song artist tags that may
 * not match the canonical name exactly (e.g. featuring variants).
 */
export function getArtistRowByName(name) {
  if (!name) return null;
  // 1. Exact canonical match (fast — indexed)
  const direct = getArtistRow(name);
  if (direct) return direct;
  // 2. Search inside raw_variants JSON array for an exact match
  const row = db.prepare(
    `SELECT * FROM artists_normalized
     WHERE EXISTS (SELECT 1 FROM json_each(artist_raw_variants) WHERE value = ?)
     LIMIT 1`
  ).get(name);
  if (!row) return null;
  return {
    artistKey:    row.artist_clean.toLowerCase(),
    canonicalName: row.artist_clean,
    bio:          row.bio || null,
    imageFile:    row.image_file || null,
    imageSource:  row.image_source || null,
    fanartFile:   row.fanart_file || null,
    genre:        row.genre || null,
    country:      row.country || null,
    formedYear:   row.formed_year || null,
    lastFetched:  row.last_fetched || null,
    nameOverride: row.name_override || 0,
    songCount:    row.song_count || 0,
    rawVariants:  (() => { try { return JSON.parse(row.artist_raw_variants); } catch { return [row.artist_clean]; } })(),
  };
}

/**
 * Normalize an artist name for fuzzy matching.
 * Lowercases, converts ' & ' and '&' → ' and ', collapses spaces, trims.
 * Used to match Last.fm artist names (which may use 'and') against library
 * artist names (which may use '&') and vice versa.
 */
function _normArtist(name) {
  return name.toLowerCase()
    .replaceAll(/\s*&\s*/g, ' and ')
    .replaceAll(/\s+/g, ' ')
    .trim();
}

// Diacritic + typographic folding on top of _normArtist. Last.fm and library
// tags frequently disagree on accents ("Tiësto" vs "Tiesto", "André" vs
// "Andre"), curly apostrophes ("O’Neal" vs "O'Neal") and Unicode hyphens
// ("All‐4‐One" vs "All-4-One") — without folding those artists silently drop
// out of the Auto-DJ similar-artists pool. NFD strips combining marks; the
// map covers letters NFD cannot decompose plus typographic punctuation.
const _FOLD_CHARS = { 'ø':'o', 'æ':'ae', 'ß':'ss', 'đ':'d', 'ł':'l', 'ð':'d', 'þ':'th', '’':"'", '‘':"'", '‐':'-', '‑':'-', '–':'-', '—':'-' };
function _foldArtistKey(name) {
  return _normArtist(name)
    .normalize('NFD')
    .replaceAll(/[\u0300-\u036f]/g, '')
    .replaceAll(/[øæßđłðþ’‘‐‑–—]/g, ch => _FOLD_CHARS[ch]);
}

// Lazily-built name indexes over artists_normalized, rebuilt when the row
// count changes (a scan added/removed artists). Count-based invalidation can
// miss same-count edits — acceptable here. exact/norm reproduce the former
// per-name SQL lookups (lower(artist_clean) = lower(?) and the '&'/'and'
// normalisation), which scanned the whole table for every Last.fm name that is
// not in the library — ~20 ms each, ~1 s per similar-artist list.
let _artistNameIndex = null;
let _artistNameIndexCount = -1;
function _sqlNormArtist(clean) {
  return clean.replaceAll(/^ +| +$/g, '').toLowerCase().replaceAll(' & ', ' and ').replaceAll('&', ' and ').replaceAll('  ', ' ');
}
function _getArtistNameIndex() {
  const count = db.prepare('SELECT COUNT(*) AS c FROM artists_normalized').get().c;
  if (_artistNameIndex && count === _artistNameIndexCount) return _artistNameIndex;
  const exact = new Map();
  const norm = new Map();
  const folded = new Map();
  for (const row of db.prepare('SELECT artist_clean, artist_raw_variants FROM artists_normalized ORDER BY rowid').all()) {
    const clean = row.artist_clean || '';
    let variants;
    try { variants = JSON.parse(row.artist_raw_variants); } catch { variants = null; }
    const lc = clean.toLowerCase();
    if (!exact.has(lc)) exact.set(lc, variants);
    const nk = _sqlNormArtist(clean);
    if (!norm.has(nk)) norm.set(nk, variants);
    const key = _foldArtistKey(clean);
    if (!key) continue;
    let set = folded.get(key);
    if (!set) { set = new Set(); folded.set(key, set); }
    if (Array.isArray(variants)) for (const v of variants) set.add(v);
    else set.add(clean);
  }
  _artistNameIndex = { exact, norm, folded };
  _artistNameIndexCount = count;
  return _artistNameIndex;
}

/**
 * Given a list of artist names from an external source (e.g. Last.fm similar-artists),
 * resolve each against the library's artists_normalized table using fuzzy normalization.
 * Returns an array of raw artist tag values (as stored in files.artist) for all matched
 * library artists — suitable for use in an IN(...) filter on the files table.
 *
 * Matching strategy (in order):
 *   1. Exact case-insensitive match on artist_clean
 *   2. Normalized match: '&' ↔ 'and', whitespace collapsed (both sides normalized)
 *   3. Diacritic-folded match (always unioned in): accents stripped, curly
 *      quotes / Unicode hyphens folded ("Tiësto" ↔ "Tiesto") — JS-side via a
 *      cached folded index, since SQLite cannot fold diacritics natively.
 *      Unioned rather than fallback-only because the library may hold both
 *      spellings as separate artist rows.
 *
 * Artists not found in the library are silently dropped so the caller gets only
 * names that will actually match rows in the files table.
 */
export function resolveArtistNamesForDJ(names) {
  if (!names || names.length === 0) return [];
  const idx = _getArtistNameIndex();
  const result = new Set();
  for (const name of names) {
    if (!name || typeof name !== 'string') continue;
    const lc = name.trim().toLowerCase();
    const nk = _normArtist(name);
    let variants;
    if (idx.exact.has(lc)) variants = idx.exact.get(lc);
    else if (idx.norm.has(nk)) variants = idx.norm.get(nk);
    if (Array.isArray(variants)) for (const v of variants) result.add(v);
    // Always union folded matches too — the library may hold BOTH spellings
    // ("Alizée" and "Alizee") as separate artist rows for the same artist.
    const folded = idx.folded.get(_foldArtistKey(name));
    if (folded) for (const v of folded) result.add(v);
  }
  return [...result];
}

// Returns the SET of artist values (from COALESCE(album_artist, artist)) that appear as
// the primary album artist on at least one file in the user's vpaths.
// Accepts a flat list of raw variant strings.  One single SQL query instead of one per artist.
export function artistsWithAlbums(variants, vpaths) {
  if (!variants || variants.length === 0 || !vpaths || vpaths.length === 0) return new Set();
  const filtered = vpathFilter(vpaths, undefined);
  if (filtered.length === 0) return new Set();
  const vIn = inClause('vpath', filtered);
  const aIn = inClause('COALESCE(album_artist, artist)', variants.map(String));
  const rows = db.prepare(
    `SELECT DISTINCT COALESCE(album_artist, artist) AS a FROM files WHERE ${vIn.sql} AND ${aIn.sql}`
  ).all(...vIn.params, ...aIn.params);
  return new Set(rows.map(r => r.a));
}

// Returns all file rows for an artist (by raw variant list) with their filepaths.
// Includes all columns needed to build release groups.
export function getArtistFiles(rawVariants, vpaths, ignoreVPaths) {
  const filtered = vpathFilter(vpaths, ignoreVPaths);
  if (filtered.length === 0 || rawVariants.length === 0) return [];

  const vIn = inClause('vpath', filtered);
  const variantList = rawVariants.map(String);
  const placeholders = variantList.map(() => '?').join(',');
  return db.prepare(`
    SELECT filepath, vpath, title, artist, album_artist, album, track, trackOf, disk, year,
           duration, aaFile, cover_file, genre, cuepoints
    FROM files
    WHERE ${vIn.sql} AND COALESCE(album_artist, artist) IN (${placeholders})
    ORDER BY filepath
  `).all(...vIn.params, ...variantList);
}

// Saves bio + image info fetched from an external service.
// Never overwrites name_override.
export function saveArtistInfo(artistClean, { bio, imageFile, imageSource, fanartFile, genre, country, formedYear, mbid } = {}) {
  db.prepare(`
    UPDATE artists_normalized
    SET bio = ?, image_file = ?, image_source = ?, last_fetched = ?,
        image_flag_wrong = CASE WHEN ? IS NOT NULL THEN 0 ELSE image_flag_wrong END,
        fanart_file  = COALESCE(?, fanart_file),
        genre        = COALESCE(?, genre),
        country      = COALESCE(?, country),
        formed_year  = COALESCE(?, formed_year),
        mbid         = COALESCE(?, mbid)
    WHERE lower(artist_clean) = lower(?)
  `).run(
    bio || null, imageFile || null, imageSource || null, Date.now(),
    imageFile || null,
    fanartFile  || null,
    genre       || null,
    country     || null,
    formedYear  || null,
    mbid        || null,
    artistClean
  );
}

/** Derive a MusicBrainz artist ID from file-level AcoustID data.
 *  Finds the most common mb_artist_id in files whose artist tag matches the
 *  canonical name (case-insensitive). Returns null if nothing is found. */
export function deriveArtistMbidFromFiles(canonicalName) {
  if (!canonicalName) return null;
  const row = db.prepare(`
    SELECT mb_artist_id, COUNT(*) AS cnt
    FROM files
    WHERE mb_artist_id IS NOT NULL
      AND lower(COALESCE(mb_artist, artist, '')) = lower(?)
    GROUP BY mb_artist_id
    ORDER BY cnt DESC
    LIMIT 1
  `).get(canonicalName);
  return row?.mb_artist_id || null;
}

export function getSimilarCache(source, key) {
  const row = db.prepare('SELECT fetched_at, payload FROM similar_cache WHERE source = ? AND key = ?').get(source, key);
  return row ? { at: row.fetched_at, value: JSON.parse(row.payload) } : null;
}

export function putSimilarCache(source, key, value) {
  db.prepare('INSERT OR REPLACE INTO similar_cache (source, key, fetched_at, payload) VALUES (?, ?, ?, ?)')
    .run(source, key, Date.now(), JSON.stringify(value));
}

export function clearSimilarCache() {
  return Number(db.prepare('DELETE FROM similar_cache').run().changes);
}

// File-level artist IDs come from AcoustID / MusicBrainz matching and are wrong on some files
// (a megamix or cover matched to another artist), so an ID only names a library artist when it
// is on most of that artist's files that carry an ID at all, and on a few of them, not one stray file.
const MBID_ARTIST_SHARE = 0.5;
const MBID_ARTIST_MIN_FILES = 3;

/** Library artist names per MusicBrainz artist ID: the artists whose ID-tagged files mostly carry that ID. */
export function artistNamesForMbids(mbids) {
  const out = new Map();
  if (!mbids?.length) return out;
  const inc = inClause('mb_artist_id', mbids);
  const rows = db.prepare(`SELECT mb_artist_id AS id, artist, COUNT(*) AS c FROM files WHERE ${inc.sql} AND artist IS NOT NULL GROUP BY mb_artist_id, artist`).all(...inc.params);
  if (!rows.length) return out;
  const artists = [...new Set(rows.map(r => r.artist))];
  const inA = inClause('artist', artists);
  const totals = new Map(db.prepare(`SELECT artist, COUNT(*) AS t FROM files WHERE ${inA.sql} AND mb_artist_id IS NOT NULL GROUP BY artist`).all(...inA.params).map(r => [r.artist, r.t]));
  for (const r of rows) {
    if (r.c < MBID_ARTIST_MIN_FILES || r.c / (totals.get(r.artist) || r.c) < MBID_ARTIST_SHARE) continue;
    if (!out.has(r.id)) out.set(r.id, []);
    out.get(r.id).push(r.artist);
  }
  return out;
}

// Admin: override the canonical display name for an artist.
export function setArtistNameOverride(artistClean, newName) {
  db.prepare(`
    UPDATE artists_normalized
    SET artist_clean = ?, name_override = 1
    WHERE lower(artist_clean) = lower(?)
  `).run(newName, artistClean);
}

// Admin: set a custom artist image (downloaded externally and stored in image-cache/artists/).
export function setArtistImage(artistClean, imageFile, imageSource) {
  db.prepare(`
    UPDATE artists_normalized
    SET image_file = ?, image_source = ?, last_fetched = ?, image_flag_wrong = 0
    WHERE lower(artist_clean) = lower(?)
  `).run(imageFile, imageSource || 'custom', Date.now(), artistClean);
}

export function setArtistImageWrongFlag(artistClean, isWrong) {
  db.prepare(`
    UPDATE artists_normalized
    SET image_flag_wrong = ?, last_fetched = CASE WHEN ? = 1 THEN NULL ELSE last_fetched END
    WHERE lower(artist_clean) = lower(?)
  `).run(isWrong ? 1 : 0, isWrong ? 1 : 0, artistClean);
}

export function markArtistFetchAttempt(artistClean) {
  db.prepare(`
    UPDATE artists_normalized
    SET last_fetched = ?
    WHERE lower(artist_clean) = lower(?)
  `).run(Date.now(), artistClean);
}

/**
 * Given a Subsonic artist_id (16-char hex), return the image_file filename
 * from artists_normalized (or null if not found / no image).
 * Used by the Subsonic getCoverArt handler for ar-<artist_id> IDs.
 */
export function getArtistImageByArtistId(artistId) {
  if (!artistId) return null;
  const fileRow = db.prepare(
    'SELECT artist FROM files WHERE artist_id = ? AND artist IS NOT NULL LIMIT 1'
  ).get(artistId);
  if (!fileRow?.artist) return null;
  const anRow = db.prepare(
    'SELECT image_file FROM artists_normalized WHERE lower(trim(artist_clean)) = lower(trim(?)) LIMIT 1'
  ).get(fileRow.artist);
  return anRow?.image_file ?? null;
}

// Biography and MusicBrainz id of the artist behind an artist_id (Subsonic
// getArtist / getArtistInfo). null when the artist has no profile.
export function getArtistProfileByArtistId(artistId) {
  if (!artistId) return null;
  const fileRow = db.prepare(
    'SELECT artist FROM files WHERE artist_id = ? AND artist IS NOT NULL LIMIT 1'
  ).get(artistId);
  if (!fileRow?.artist) return null;
  return db.prepare(
    'SELECT bio, mbid FROM artists_normalized WHERE lower(trim(artist_clean)) = lower(trim(?)) LIMIT 1'
  ).get(fileRow.artist) ?? null;
}

export function getArtistImageAudit(kind, limit = 200) {
  const n = Math.max(1, Math.min(1000, Number(limit) || 200));
  let where = "artist_clean != ''";
  if (kind === 'missing') {
    where += " AND (image_file IS NULL OR image_file = '') AND last_fetched IS NULL";
  } else if (kind === 'no-image') {
    where += " AND (image_file IS NULL OR image_file = '') AND last_fetched IS NOT NULL";
  } else if (kind === 'wrong') {
    where += ' AND image_flag_wrong = 1';
  } else if (kind === 'with-image') {
    where += " AND image_file IS NOT NULL AND image_file != ''";
  }
  const rows = db.prepare(`
    SELECT artist_clean, image_file, image_source, song_count, image_flag_wrong, last_fetched
    FROM artists_normalized
    WHERE ${where}
    ORDER BY song_count DESC, artist_clean COLLATE NOCASE
    LIMIT ?
  `).all(n);
  return rows.map(r => ({
    artistKey: String(r.artist_clean || '').toLowerCase(),
    canonicalName: r.artist_clean,
    imageFile: r.image_file || null,
    imageSource: r.image_source || null,
    songCount: r.song_count || 0,
    wrongFlag: !!r.image_flag_wrong,
    lastFetched: r.last_fetched || null,
  }));
}

export function getArtistImageAuditCounts() {
  const row = db.prepare(`
    SELECT
      SUM(CASE WHEN (image_file IS NULL OR image_file = '') AND last_fetched IS NULL THEN 1 ELSE 0 END) AS missing,
      SUM(CASE WHEN (image_file IS NULL OR image_file = '') AND last_fetched IS NOT NULL THEN 1 ELSE 0 END) AS no_image,
      SUM(CASE WHEN image_flag_wrong = 1 THEN 1 ELSE 0 END) AS wrong,
      SUM(CASE WHEN image_file IS NOT NULL AND image_file != '' THEN 1 ELSE 0 END) AS withImage
    FROM artists_normalized
    WHERE artist_clean != ''
  `).get() || { missing: 0, no_image: 0, wrong: 0, withImage: 0 };
  return {
    missing: Number(row.missing || 0),
    noImage: Number(row.no_image || 0),
    wrong: Number(row.wrong || 0),
    withImage: Number(row.withImage || 0),
  };
}

// Returns artist_clean values where last_fetched IS NULL (never fetched) — used
// by the auto-fetch queue after a scan completes.
export function getArtistsNeedingFetch(limit = 500) {
  return db.prepare(
    `SELECT artist_clean FROM artists_normalized
     WHERE last_fetched IS NULL AND (image_file IS NULL OR image_file = '')
     ORDER BY song_count DESC NULLS LAST, artist_clean COLLATE NOCASE
     LIMIT ?`
  ).all(Math.max(1, Math.min(100000, Number(limit) || 500))).map(r => r.artist_clean);
}

export function getArtistsForTadbRetry(limit = 500, force = false) {
  // Returns no-image artists (tried before but got no image) ordered by song count desc.
  // These will be retried via TheAudioDB only — Discogs was already tried.
  //
  // force=false (background/automatic): enforces a 30-day per-artist cooldown so
  //   niche artists not found in any database are not hammered on every trigger.
  // force=true (user-initiated via admin UI): bypasses the cooldown so the user
  //   can always explicitly re-trigger a full retry regardless of last_fetched.
  const n = Math.max(1, Math.min(2000, Number(limit) || 500));
  if (force) {
    return db.prepare(
      `SELECT artist_clean FROM artists_normalized
       WHERE image_file IS NULL AND last_fetched IS NOT NULL
       ORDER BY song_count DESC NULLS LAST, artist_clean COLLATE NOCASE
       LIMIT ?`
    ).all(n).map(r => r.artist_clean);
  }
  const TADB_RETRY_COOLDOWN_MS = 30 * 24 * 60 * 60 * 1000; // 30 days
  const cutoff = Date.now() - TADB_RETRY_COOLDOWN_MS;
  return db.prepare(
    `SELECT artist_clean FROM artists_normalized
     WHERE image_file IS NULL AND last_fetched IS NOT NULL AND last_fetched < ?
     ORDER BY song_count DESC NULLS LAST, artist_clean COLLATE NOCASE
     LIMIT ?`
  ).all(cutoff, n).map(r => r.artist_clean);
}

export function searchFiles(searchCol, searchTerm, vpaths, ignoreVPaths, filepathPrefix, excludeFilepathPrefixes, negativeTerms = [], limit) {
  const validCols = ['title', 'artist', 'album', 'filepath'];
  // String = one FTS5 column; array = column-filter set (term matches ANY listed column).
  let colSet;
  if (Array.isArray(searchCol)) {
    if (searchCol.length === 0 || !searchCol.every(c => validCols.includes(c))) { return []; }
    colSet = searchCol.join(' ');
  } else {
    if (!validCols.includes(searchCol)) { return []; }
    colSet = searchCol;
  }

  const filtered = vpathFilter(vpaths, ignoreVPaths);
  if (filtered.length === 0) { return []; }

  const vIn = inClause('f.vpath', filtered);
  const ep = excludePrefixClauses(excludeFilepathPrefixes, 'f.vpath', 'f.filepath');

  // Build FTS5 MATCH query: column-filtered prefix match + optional NOT exclusions
  const notClause = negativeTerms.map(t => ` NOT "${escapeFts(t)}"`).join('');
  const ftsQuery = `{${colSet}} : "${escapeFts(searchTerm)}"*${notClause}`;
  const rowLimit = normalizeSearchLimit(limit, 800);
  const shortTerm = String(searchTerm || '').trim().length < 2;

  const params = [...vIn.params, ...ep.params, ftsQuery];
  // fts_files is the outer (driving) table so SQLite uses the FTS5 index scan.
  // ORDER BY rank for relevance ordering on regular queries, with a bounded
  // LIMIT to prevent broad terms from scanning huge candidate sets.
  let sql = `SELECT f.rowid AS id, f.* FROM fts_files ft
    JOIN files f ON f.rowid = ft.rowid
    WHERE ${vIn.sql}${ep.sql}
    AND ft.fts_files MATCH ?`;
  if (filepathPrefix && typeof filepathPrefix === 'string') {
    sql += String.raw` AND f.filepath LIKE ? ESCAPE '\'`;
    params.push(filepathPrefix.replaceAll(/[%_\\]/g, String.raw`\$&`) + '%');
  }
  if (!shortTerm) sql += ' ORDER BY bm25(fts_files, 10.0, 5.0, 5.0, 3.0, 2.0, 1.0)';
  sql += ' LIMIT ?';
  params.push(rowLimit);
  const rows = _prepare(sql).all(...params);
  return rows.map(mapFileRow);
}

// Artist→Album search: find unique albums whose ARTIST column matches the query.
// Unlike searchFiles('artist',...) which fetches 50 rows and deduplicates in JS
// (giving only the albums with the most tracks), this query groups at the SQL
// level so LIMIT 50 counts unique albums. This way "Cerrone" returns 50 Cerrone
// albums instead of the same 3-5 albums that happen to have the most tracks.
export function getAlbumVersionInventory() {
  return _prepare(`
    SELECT album_version_source, COUNT(*) AS cnt
    FROM files
    WHERE album_version_source IS NOT NULL
    GROUP BY album_version_source
    ORDER BY cnt DESC
  `).all();
}

export function searchAlbumsByArtist(searchTerm, vpaths, ignoreVPaths, filepathPrefix, excludeFilepathPrefixes, negativeTerms = [], limit) {
  const filtered = vpathFilter(vpaths, ignoreVPaths);
  if (filtered.length === 0) { return []; }

  const vIn = inClause('f.vpath', filtered);
  const ep = excludePrefixClauses(excludeFilepathPrefixes, 'f.vpath', 'f.filepath');

  const notClause = negativeTerms.map(t => ` NOT "${escapeFts(t)}"`).join('');
  const ftsQuery = `{artist} : "${escapeFts(searchTerm)}"*${notClause}`;
  const rowLimit = normalizeSearchLimit(limit, 800);

  const params = [...vIn.params, ...ep.params, ftsQuery];
  // GROUP BY album at SQL level: LIMIT 50 counts distinct albums, not rows.
  // MAX(aaFile) / MAX(cover_file) picks a non-null art file from the group.
  let sql = `SELECT f.album, MAX(f.aaFile) AS aaFile, MAX(f.cover_file) AS cover_file, MAX(f.album_version) AS album_version
    FROM fts_files ft
    JOIN files f ON f.rowid = ft.rowid
    WHERE ${vIn.sql}${ep.sql}
    AND ft.fts_files MATCH ?`;
  if (filepathPrefix && typeof filepathPrefix === 'string') {
    sql += String.raw` AND f.filepath LIKE ? ESCAPE '\'`;
    params.push(filepathPrefix.replaceAll(/[%_\\]/g, String.raw`\$&`) + '%');
  }
  sql += ' GROUP BY f.album';
  sql += ' LIMIT ?';
  params.push(rowLimit);
  return _prepare(sql).all(...params);
}

// Multi-word cross-field search: every positive token must appear somewhere
// across title/artist/album/filepath. Enables queries like "chaka khan fate"
// where artist words and title words are spread across columns.
export function searchFilesAllWords(tokens, vpaths, ignoreVPaths, filepathPrefix, excludeFilepathPrefixes, negativeTerms = [], limit) {
  const filtered = vpathFilter(vpaths, ignoreVPaths);
  if (filtered.length === 0 || tokens.length === 0) { return []; }

  const vIn = inClause('f.vpath', filtered);
  const ep = excludePrefixClauses(excludeFilepathPrefixes, 'f.vpath', 'f.filepath');

  // Each positive token must match at least one column (prefix match)
  const posClause = tokens.map(t => `"${escapeFts(t)}"*`).join(' AND ');
  const notClause = negativeTerms.map(t => ` NOT "${escapeFts(t)}"`).join('');
  const ftsQuery = posClause + notClause;
  const rowLimit = normalizeSearchLimit(limit, 800);

  const params = [...vIn.params, ...ep.params, ftsQuery];
  // Same optimizations as searchFiles: FTS as outer table, ORDER BY rank, bounded LIMIT.
  let sql = `SELECT f.rowid AS id, f.* FROM fts_files ft
    JOIN files f ON f.rowid = ft.rowid
    WHERE ${vIn.sql}${ep.sql}
    AND ft.fts_files MATCH ?`;
  if (filepathPrefix && typeof filepathPrefix === 'string') {
    sql += String.raw` AND f.filepath LIKE ? ESCAPE '\'`;
    params.push(filepathPrefix.replaceAll(/[%_\\]/g, String.raw`\$&`) + '%');
  }
  sql += ' ORDER BY bm25(fts_files, 10.0, 5.0, 5.0, 3.0, 2.0, 1.0)';
  sql += ' LIMIT ?';
  params.push(rowLimit);
  const rows = _prepare(sql).all(...params);
  return rows.map(mapFileRow);
}

// Paginated "list all songs" — used by Subsonic search3 with empty query.
// OpenSubsonic spec: "A blank query will return everything."
export function listAllSongs(vpaths, ignoreVPaths, excludeFilepathPrefixes, filepathPrefix, offset, limit) {
  const filtered = vpathFilter(vpaths, ignoreVPaths);
  if (filtered.length === 0) { return []; }
  const vIn = inClause('vpath', filtered);
  const ep = excludePrefixClauses(excludeFilepathPrefixes);
  const params = [...vIn.params, ...ep.params];
  let sql = `SELECT rowid AS id, * FROM files WHERE ${vIn.sql}${ep.sql}`;
  if (filepathPrefix && typeof filepathPrefix === 'string') {
    sql += String.raw` AND filepath LIKE ? ESCAPE '\'`;
    params.push(filepathPrefix.replaceAll(/[%_\\]/g, String.raw`\$&`) + '%');
  }
  // NULLs/whitespace-only last so properly tagged songs are returned first in paginated sync
  // Use REPLACE to strip all whitespace types (tabs, newlines) before TRIM check
  const wsNull = c => `CASE WHEN TRIM(REPLACE(REPLACE(REPLACE(COALESCE(${c},''),CHAR(9),' '),CHAR(10),' '),CHAR(13),' '))='' THEN 1 ELSE 0 END`;
  sql += ` ORDER BY ${wsNull('artist')}, artist COLLATE NOCASE,` +
         ` ${wsNull('album')}, album COLLATE NOCASE, track LIMIT ? OFFSET ?`;
  params.push(limit, offset);
  const rows = db.prepare(sql).all(...params);
  return rows.map(mapFileRow);
}

export function getUserSettings(username) {
  const row = db.prepare('SELECT prefs, queue FROM user_settings WHERE username = ?').get(username);
  if (!row) return { prefs: {}, queue: null };
  return {
    prefs: JSON.parse(row.prefs || '{}'),
    queue: JSON.parse(row.queue || 'null'),
  };
}

export function saveUserSettings(username, patch) {
  const existing = getUserSettings(username);
  if (patch.prefs !== undefined) existing.prefs = Object.assign(existing.prefs, patch.prefs);
  if (patch.queue !== undefined) existing.queue = patch.queue;
  db.prepare(
    'INSERT INTO user_settings (username, prefs, queue) VALUES (?, ?, ?) ON CONFLICT(username) DO UPDATE SET prefs = excluded.prefs, queue = excluded.queue'
  ).run(username, JSON.stringify(existing.prefs), JSON.stringify(existing.queue));
}

export function getRatedSongs(vpaths, username, ignoreVPaths, excludeFilepathPrefixes) {
  const filtered = vpathFilter(vpaths, ignoreVPaths);
  if (filtered.length === 0) { return []; }
  const vIn = inClause('f.vpath', filtered);
  const ep = excludePrefixClauses(excludeFilepathPrefixes, 'f.vpath', 'f.filepath');
  const rows = db.prepare(`
    SELECT f.rowid AS id, f.*, um.rating
    FROM user_metadata um
    INNER JOIN files f ON f.hash = um.hash
    WHERE um.user = ? AND um.rating > 0 AND ${vIn.sql}${ep.sql}
    ORDER BY um.rating DESC
  `).all(username, ...vIn.params, ...ep.params);
  return rows.map(mapFileRow);
}

export function getRecentlyAdded(vpaths, username, limit, ignoreVPaths, opts = {}) {
  const filtered = vpathFilter(vpaths, ignoreVPaths);
  if (filtered.length === 0) { return []; }
  const vIn = inClause('f.vpath', filtered);
  const daysVIn = inClause('vpath', filtered);
  const pf = prefixClause(opts.filepathPrefix, 'f.filepath');
  const ep = excludePrefixClauses(opts.excludeFilepathPrefixes, 'f.vpath', 'f.filepath');
  const ip = includePrefixClauses(opts.includeFilepathPrefixes, 'f.vpath', 'f.filepath');
  const maxDays = opts.maxDays ?? 7;
  // CTE finds the N most recent distinct calendar days that had additions.
  // "Last N days with songs added" — never empty, old bulk imports fall off naturally.
  const rows = db.prepare(`
    WITH active_days AS (
      SELECT DISTINCT date(ts, 'unixepoch') AS day
      FROM files
      WHERE ts > 0 AND ${daysVIn.sql}
      ORDER BY day DESC
      LIMIT ?
    )
    SELECT f.rowid AS id, f.*, um.rating
    FROM files f
    LEFT JOIN user_metadata um ON f.hash = um.hash AND um.user = ?
    WHERE date(f.ts, 'unixepoch') IN (SELECT day FROM active_days)
    AND ${vIn.sql}${pf.sql}${ep.sql}${ip.sql} AND f.ts > 0
    ORDER BY CASE WHEN f.ts > unixepoch() THEN 0 ELSE f.ts END DESC, f.rowid DESC
    LIMIT ?
  `).all(...daysVIn.params, maxDays, username, ...vIn.params, ...pf.params, ...ep.params, ...ip.params, limit);
  return rows.map(mapFileRow);
}

export function getRecentlyPlayed(vpaths, username, limit, ignoreVPaths, opts = {}) {
  const filtered = vpathFilter(vpaths, ignoreVPaths);
  if (filtered.length === 0) { return []; }
  const vIn = inClause('f.vpath', filtered);
  const pf = prefixClause(opts.filepathPrefix, 'f.filepath');
  const ep = excludePrefixClauses(opts.excludeFilepathPrefixes, 'f.vpath', 'f.filepath');
  const ip = includePrefixClauses(opts.includeFilepathPrefixes, 'f.vpath', 'f.filepath');
  const rows = db.prepare(`
    SELECT f.rowid AS id, f.*, um.rating, um.lp AS lastPlayed, um.pc AS playCount
    FROM user_metadata um
    INNER JOIN files f ON f.hash = um.hash
    WHERE um.user = ? AND um.lp > 0 AND ${vIn.sql}${pf.sql}${ep.sql}${ip.sql}
    ORDER BY um.lp DESC
    LIMIT ?
  `).all(username, ...vIn.params, ...pf.params, ...ep.params, ...ip.params, limit);
  return rows.map(mapFileRow);
}

export function getMostPlayed(vpaths, username, limit, ignoreVPaths, opts = {}) {
  const filtered = vpathFilter(vpaths, ignoreVPaths);
  if (filtered.length === 0) { return []; }
  const vIn = inClause('f.vpath', filtered);
  const pf = prefixClause(opts.filepathPrefix, 'f.filepath');
  const ep = excludePrefixClauses(opts.excludeFilepathPrefixes, 'f.vpath', 'f.filepath');
  const ip = includePrefixClauses(opts.includeFilepathPrefixes, 'f.vpath', 'f.filepath');
  const rows = db.prepare(`
    SELECT f.rowid AS id, f.*, um.rating, um.lp AS lastPlayed, um.pc AS playCount
    FROM user_metadata um
    INNER JOIN files f ON f.hash = um.hash
    WHERE um.user = ? AND um.pc > 0 AND ${vIn.sql}${pf.sql}${ep.sql}${ip.sql}
    ORDER BY um.pc DESC
    LIMIT ?
  `).all(username, ...vIn.params, ...pf.params, ...ep.params, ...ip.params, limit);
  return rows.map(mapFileRow);
}

export function getAllFilesWithMetadata(vpaths, username, opts) {
  const filtered = vpathFilter(vpaths, opts.ignoreVPaths);
  if (filtered.length === 0) { return []; }
  const vIn = inClause('f.vpath', filtered);
  const ep = excludePrefixClauses(opts.excludeFilepathPrefixes, 'f.vpath', 'f.filepath');
  const ip = includePrefixClauses(opts.includeFilepathPrefixes, 'f.vpath', 'f.filepath');

  // opts.columns === 'autodj': only what Auto-DJ scoring and dedup read — the
  // full row is ~80 columns and the server-side radio fetches many pools.
  const cols = opts.columns === 'autodj' ? AUTODJ_COLUMNS : 'f.*';
  let sql = `
    SELECT f.rowid AS id, ${cols}, um.rating
    FROM files f
    LEFT JOIN user_metadata um ON f.hash = um.hash AND um.user = ?
    WHERE ${vIn.sql}${ep.sql}${ip.sql}
  `;
  const params = [username, ...vIn.params, ...ep.params, ...ip.params];

  if (opts.filepathPrefix && typeof opts.filepathPrefix === 'string') {
    sql += String.raw` AND f.filepath LIKE ? ESCAPE '\'`;
    params.push(opts.filepathPrefix.replaceAll(/[%_\\]/g, String.raw`\$&`) + '%');
  }

  const minRating = Number(opts.minRating);
  if (minRating && typeof minRating === 'number' && minRating <= 10 && minRating >= 1) {
    sql += ' AND um.rating >= ?';
    params.push(opts.minRating);
  }

  if (opts.artists && Array.isArray(opts.artists) && opts.artists.length > 0) {
    const aIn = inClause('f.artist', opts.artists);
    sql += ` AND ${aIn.sql}`;
    params.push(...aIn.params);
  }

  if (opts.ignoreArtists && Array.isArray(opts.ignoreArtists) && opts.ignoreArtists.length > 0) {
    const placeholders = opts.ignoreArtists.map(() => '?').join(',');
    sql += ` AND REPLACE(LOWER(COALESCE(f.artist, '')), '.', '') NOT IN (${placeholders})`;
    params.push(...opts.ignoreArtists.map(a => String(a).toLowerCase().replaceAll('.', '')));
  }

  sql = _appendBpmKeyFilters(sql, params, opts);
  sql = _appendGenreFilter(sql, params, opts);
  sql = _appendDurationFilter(sql, params, opts);

  // opts.sample: a random sample of the scope instead of all of it.
  const sample = Number(opts.sample);
  if (Number.isInteger(sample) && sample > 0) {
    sql += ' ORDER BY RANDOM() LIMIT ?';
    params.push(sample);
  }

  const rows = db.prepare(sql).all(...params);
  return rows.map(mapFileRow);
}

const AUTODJ_COLUMNS = 'f.hash, f.vpath, f.filepath, f.title, f.artist, f.album_artist, f.album, f.genre, f.year, f.bpm, f.musical_key, f.duration';

// ── Lightweight random-pick helpers (used by Auto-DJ no-filter path) ──────────
// Avoid loading all 100k+ rows into heap just to pick one index.
// Strategy: COUNT(*) to get candidate size → caller picks a random offset →
// fetch LIMIT 1 OFFSET n.  The ignore list is a small array of previously-picked
// offsets; we skip any that map onto ignored offsets by advancing the offset by
// the number of ignored positions below it.
//
// Shared BPM + musical-key SQL filter appender — used by multiple query builders.
function _appendBpmRangeFilter(sql, params, opts) {
  if (Array.isArray(opts.bpmRanges) && opts.bpmRanges.length > 0) {
    const clauses = opts.bpmRanges.map(() => '(f.bpm >= ? AND f.bpm <= ?)').join(' OR ');
    sql += ` AND f.bpm IS NOT NULL AND (${clauses})`;
    for (const r of opts.bpmRanges) { params.push(Number(r.min), Number(r.max)); }
  } else {
    if (opts.requireBpm)    { sql += ' AND f.bpm IS NOT NULL'; }
    if (opts.bpmMin != null) { sql += ' AND f.bpm IS NOT NULL AND f.bpm >= ?'; params.push(Number(opts.bpmMin)); }
    if (opts.bpmMax != null) { sql += ' AND f.bpm IS NOT NULL AND f.bpm <= ?'; params.push(Number(opts.bpmMax)); }
  }
  return sql;
}

function _appendMusicalKeyFilter(sql, params, opts) {
  if (opts.requireMusicalKey) { sql += ' AND f.musical_key IS NOT NULL'; }
  if (Array.isArray(opts.musicalKeys) && opts.musicalKeys.length > 0) {
    const rawKeys = [...new Set(opts.musicalKeys.flatMap(c => CAMELOT_TO_KEYS[c?.toUpperCase() ?? c] || []))];
    if (rawKeys.length > 0) {
      const kIn = rawKeys.map(() => '?').join(',');
      sql += ` AND f.musical_key IS NOT NULL AND f.musical_key IN (${kIn})`;
      params.push(...rawKeys);
    }
  }
  return sql;
}

function _appendBpmKeyFilters(sql, params, opts) {
  sql = _appendBpmRangeFilter(sql, params, opts);
  sql = _appendMusicalKeyFilter(sql, params, opts);
  return sql;
}

function _appendGenreFilter(sql, params, opts) {
  if (!Array.isArray(opts.genreRawStrings) || opts.genreRawStrings.length === 0) return sql;
  const placeholders = opts.genreRawStrings.map(() => '?').join(',');
  if (opts.genreMode === 'blacklist') {
    sql += ` AND (f.genre IS NULL OR f.genre = '' OR f.genre NOT IN (${placeholders}))`;
  } else {
    sql += ` AND f.genre IS NOT NULL AND f.genre != '' AND f.genre IN (${placeholders})`;
  }
  params.push(...opts.genreRawStrings);
  return sql;
}

// Auto-DJ track-length window (minDuration/maxDuration, in SECONDS — same
// units as the `duration` column and the wire `duration` field). Both bounds
// are independent and optional. Unknown-duration rows (NULL — file never
// scanned for length) are EXCLUDED by default, same rule the BPM/key filters
// and the genre whitelist already apply; `allowUnknownDuration: true` lets
// them ride along instead, which matters on partially-scanned libraries.
function _appendDurationFilter(sql, params, opts) {
  const hasMin = Number.isFinite(Number(opts.minDuration)) && Number(opts.minDuration) > 0;
  const hasMax = Number.isFinite(Number(opts.maxDuration)) && Number(opts.maxDuration) > 0;
  if (!hasMin && !hasMax) return sql;
  const range = [];
  if (hasMin) range.push('f.duration >= ?');
  if (hasMax) range.push('f.duration <= ?');
  const inRange = `f.duration IS NOT NULL AND ${range.join(' AND ')}`;
  sql += opts.allowUnknownDuration === true ? ` AND (f.duration IS NULL OR (${inRange}))` : ` AND (${inRange})`;
  if (hasMin) params.push(Number(opts.minDuration));
  if (hasMax) params.push(Number(opts.maxDuration));
  return sql;
}

// Shared WHERE-clause builder (same filters as getAllFilesWithMetadata minus artists).
function _buildRandomWhere(opts, filtered) {
  const vIn = inClause('f.vpath', filtered);
  const ep = excludePrefixClauses(opts.excludeFilepathPrefixes, 'f.vpath', 'f.filepath');
  const ip = includePrefixClauses(opts.includeFilepathPrefixes, 'f.vpath', 'f.filepath');
  let sql = `FROM files f LEFT JOIN user_metadata um ON f.hash = um.hash AND um.user = ? WHERE ${vIn.sql}${ep.sql}${ip.sql}`;
  const params = [...vIn.params, ...ep.params, ...ip.params];

  if (opts.filepathPrefix && typeof opts.filepathPrefix === 'string') {
    sql += String.raw` AND f.filepath LIKE ? ESCAPE '\'`;
    params.push(opts.filepathPrefix.replaceAll(/[%_\\]/g, String.raw`\$&`) + '%');
  }
  const minRating = Number(opts.minRating);
  if (minRating && minRating <= 10 && minRating >= 1) {
    sql += ' AND um.rating >= ?';
    params.push(minRating);
  }
  if (opts.ignoreArtists && Array.isArray(opts.ignoreArtists) && opts.ignoreArtists.length > 0) {
    const placeholders = opts.ignoreArtists.map(() => '?').join(',');
    sql += ` AND REPLACE(LOWER(COALESCE(f.artist, '')), '.', '') NOT IN (${placeholders})`;
    params.push(...opts.ignoreArtists.map(a => String(a).toLowerCase().replaceAll('.', '')));
  }
  sql = _appendBpmKeyFilters(sql, params, opts);
  sql = _appendGenreFilter(sql, params, opts);
  sql = _appendDurationFilter(sql, params, opts);
  return { sql, params };
}

export function countFilesForRandom(vpaths, username, opts) {
  const filtered = vpathFilter(vpaths, opts.ignoreVPaths);
  if (filtered.length === 0) return 0;
  const { sql, params } = _buildRandomWhere(opts, filtered);
  const row = db.prepare(`SELECT COUNT(*) AS n ${sql}`).get(username, ...params);
  return row ? row.n : 0;
}

// Returns the single row at the given 0-based offset within the same candidate set.
export function pickFileAtOffset(vpaths, username, opts, offset) {
  const filtered = vpathFilter(vpaths, opts.ignoreVPaths);
  if (filtered.length === 0) return null;
  const { sql, params } = _buildRandomWhere(opts, filtered);
  const row = db.prepare(
    `SELECT f.rowid AS id, f.*, um.rating ${sql} ORDER BY f.rowid LIMIT 1 OFFSET ?`
  ).get(username, ...params, offset);
  return row ? mapFileRow(row) : null;
}

export function getGenres(vpaths, ignoreVPaths, opts = {}) {
  const filtered = vpathFilter(vpaths, ignoreVPaths);
  if (filtered.length === 0) return [];
  const vIn = inClause('vpath', filtered);
  const pf = prefixClause(opts.filepathPrefix);
  const ip = includePrefixClauses(opts.includeFilepathPrefixes);
  return db.prepare(
    `SELECT genre, COUNT(*) AS cnt FROM files WHERE ${vIn.sql}${pf.sql}${ip.sql} AND genre IS NOT NULL AND genre != '' GROUP BY genre ORDER BY genre COLLATE NOCASE`
  ).all(...vIn.params, ...pf.params, ...ip.params);
}

export function getSongsByGenre(genre, vpaths, username, ignoreVPaths, opts = {}) {
  const filtered = vpathFilter(vpaths, ignoreVPaths);
  if (filtered.length === 0) return [];
  const vIn = inClause('f.vpath', filtered);
  const pf = prefixClause(opts.filepathPrefix, 'f.filepath');
  const rows = db.prepare(`
    SELECT f.rowid AS id, f.*, um.rating
    FROM files f
    LEFT JOIN user_metadata um ON f.hash = um.hash AND um.user = ?
    WHERE ${vIn.sql}${pf.sql} AND f.genre = ?
    ORDER BY f.artist COLLATE NOCASE, f.album COLLATE NOCASE, f.disk, f.track
  `).all(username, ...vIn.params, ...pf.params, genre);
  return rows.map(mapFileRow);
}

/**
 * Fetch songs matching any of the given raw DB genre strings.
 * rawGenres is the full Set/Array from mergeGenreRows().rawMap — it contains
 * the original multi-value strings (e.g. "House, Trance, Chillout") as well
 * as single-tag values so an exact IN clause is sufficient.
 */
export function getSongsByGenreRaw(rawGenres, vpaths, username, ignoreVPaths, includeFilepathPrefixes) {
  const filtered = vpathFilter(vpaths, ignoreVPaths);
  if (filtered.length === 0) return [];
  const genreList = [...rawGenres];
  if (genreList.length === 0) return [];
  const vIn    = inClause('f.vpath', filtered);
  const gIn    = inClause('f.genre', genreList);
  const ip     = includePrefixClauses(includeFilepathPrefixes, 'f.vpath', 'f.filepath');
  const rows = db.prepare(`
    SELECT f.rowid AS id, f.*, um.rating
    FROM files f
    LEFT JOIN user_metadata um ON f.hash = um.hash AND um.user = ?
    WHERE ${vIn.sql} AND ${gIn.sql}${ip.sql}
    ORDER BY f.artist COLLATE NOCASE, f.album COLLATE NOCASE, f.disk, f.track
  `).all(username, ...vIn.params, ...gIn.params, ...ip.params);
  return rows.map(mapFileRow);
}

export function getDecades(vpaths, ignoreVPaths, includeFilepathPrefixes) {
  const filtered = vpathFilter(vpaths, ignoreVPaths);
  if (filtered.length === 0) return [];
  const vIn = inClause('vpath', filtered);
  const ip  = includePrefixClauses(includeFilepathPrefixes);
  return db.prepare(
    `SELECT (year / 10 * 10) AS decade, COUNT(*) AS cnt, COUNT(DISTINCT album) AS albums FROM files WHERE ${vIn.sql}${ip.sql} AND year >= 1900 AND year <= 2030 GROUP BY decade ORDER BY decade`
  ).all(...vIn.params, ...ip.params);
}

export function getAlbumsByDecade(decade, vpaths, ignoreVPaths, excludeFilepathPrefixes, includeFilepathPrefixes) {
  const filtered = vpathFilter(vpaths, ignoreVPaths);
  if (filtered.length === 0) return [];
  const vIn = inClause('vpath', filtered);
  const ep  = excludePrefixClauses(excludeFilepathPrefixes);
  const ip  = includePrefixClauses(includeFilepathPrefixes);
  return db.prepare(`
    SELECT album AS name,
           MAX(aaFile) AS album_art_file,
           MIN(year)   AS year,
           artist
    FROM files
    WHERE ${vIn.sql}${ep.sql}${ip.sql} AND album IS NOT NULL AND year >= ? AND year <= ?
    GROUP BY album, artist
    ORDER BY MIN(year), album COLLATE NOCASE
  `).all(...vIn.params, ...ep.params, ...ip.params, decade, decade + 9);
}

export function getSongsByDecade(decade, vpaths, username, ignoreVPaths, includeFilepathPrefixes) {
  const filtered = vpathFilter(vpaths, ignoreVPaths);
  if (filtered.length === 0) return [];
  const vIn = inClause('f.vpath', filtered);
  const ip  = includePrefixClauses(includeFilepathPrefixes, 'f.vpath', 'f.filepath');
  const rows = db.prepare(`
    SELECT f.rowid AS id, f.*, um.rating
    FROM files f
    LEFT JOIN user_metadata um ON f.hash = um.hash AND um.user = ?
    WHERE ${vIn.sql}${ip.sql} AND f.year >= ? AND f.year <= ?
    ORDER BY f.artist COLLATE NOCASE, f.album COLLATE NOCASE, f.disk, f.track
  `).all(username, ...vIn.params, ...ip.params, decade, decade + 9);
  return rows.map(mapFileRow);
}

export function getUnplayedGems(username, vpaths, ignoreVPaths, limit = 100) {
  const filtered = vpathFilter(vpaths, ignoreVPaths);
  if (filtered.length === 0) return [];
  const safeLimit = Math.min(Math.max(1, Number(limit) || 100), 500);
  const vIn = inClause('f.vpath', filtered);
  return db.prepare(`
    SELECT f.rowid AS id, f.*, NULL AS rating
    FROM files f
    LEFT JOIN user_metadata um ON f.hash = um.hash AND um.user = ?
    WHERE ${vIn.sql} AND COALESCE(um.pc, 0) = 0
    ORDER BY f.year DESC, f.album COLLATE NOCASE, f.disk, f.track
    LIMIT ${safeLimit}
  `).all(username, ...vIn.params).map(mapFileRow);
}

export function countUnplayedGems(username, vpaths, ignoreVPaths) {
  const filtered = vpathFilter(vpaths, ignoreVPaths);
  if (filtered.length === 0) return 0;
  const vIn = inClause('f.vpath', filtered);
  const row = db.prepare(`
    SELECT COUNT(*) AS cnt
    FROM files f
    LEFT JOIN user_metadata um ON f.hash = um.hash AND um.user = ?
    WHERE ${vIn.sql} AND COALESCE(um.pc, 0) = 0
  `).get(username, ...vIn.params);
  return row?.cnt ?? 0;
}

export function getAlbumsByGenre(rawGenres, vpaths, ignoreVPaths, excludeFilepathPrefixes, includeFilepathPrefixes) {
  const filtered = vpathFilter(vpaths, ignoreVPaths);
  if (filtered.length === 0) return [];
  const genreList = [...rawGenres];
  if (genreList.length === 0) return [];
  const vIn = inClause('vpath', filtered);
  const gIn = inClause('genre', genreList);
  const ep  = excludePrefixClauses(excludeFilepathPrefixes);
  const ip  = includePrefixClauses(includeFilepathPrefixes);
  return db.prepare(`
    SELECT album AS name,
           MAX(aaFile) AS album_art_file,
           MIN(year)   AS year,
           artist
    FROM files
    WHERE ${vIn.sql} AND ${gIn.sql}${ep.sql}${ip.sql} AND album IS NOT NULL
    GROUP BY album, artist
    ORDER BY artist COLLATE NOCASE, album COLLATE NOCASE
  `).all(...vIn.params, ...gIn.params, ...ep.params, ...ip.params);
}


// User Metadata
export function findUserMetadata(hash, username) {
  const row = db.prepare('SELECT rowid AS id, * FROM user_metadata WHERE hash = ? AND user = ?').get(hash, username);
  return row || null;
}

export function insertUserMetadata(obj) {
  db.prepare('INSERT INTO user_metadata (hash, user, rating, pc, lp) VALUES (?, ?, ?, ?, ?)').run(
    obj.hash, obj.user, obj.rating ?? null, obj.pc ?? 0, obj.lp ?? null
  );
}

export function updateUserMetadata(obj) {
  db.prepare('UPDATE user_metadata SET rating = ?, pc = ?, lp = ? WHERE hash = ? AND user = ?').run(
    obj.rating ?? null, obj.pc ?? 0, obj.lp ?? null, obj.hash, obj.user
  );
}

export function resetPlayCounts(username) {
  db.prepare('UPDATE user_metadata SET pc = 0 WHERE user = ?').run(username);
}

export function resetRecentlyPlayed(username) {
  db.prepare('UPDATE user_metadata SET lp = NULL WHERE user = ?').run(username);
}

// Playlists
export function getUserPlaylists(username) {
  // Split the stored full-path (vpath + '/' + filepath) into its two parts so
  // SQLite can use the existing (filepath, vpath) composite index instead of
  // doing a full-table concat scan on 130 k+ rows (was 7 s, now <5 ms).
  return db.prepare(`
    SELECT p.name,
           MIN(p.created) AS created,
           COUNT(f.rowid) AS songCount,
           CAST(COALESCE(SUM(f.duration), 0) AS INTEGER) AS totalDuration
    FROM playlists p
    LEFT JOIN playlists e ON e.user = p.user AND e.name = p.name AND e.filepath IS NOT NULL
    LEFT JOIN files f
      ON f.vpath   = SUBSTR(e.filepath, 1, INSTR(e.filepath, '/') - 1)
     AND f.filepath = SUBSTR(e.filepath, INSTR(e.filepath, '/') + 1)
    WHERE p.user = ? AND p.filepath IS NULL
    GROUP BY p.name
  `).all(username);
}

export function findPlaylist(username, playlistName) {
  const row = db.prepare('SELECT rowid AS id, * FROM playlists WHERE user = ? AND name = ? LIMIT 1').get(username, playlistName);
  return row || null;
}

export function createPlaylistEntry(entry) {
  db.prepare('INSERT INTO playlists (name, filepath, user, live, created) VALUES (?, ?, ?, ?, ?)').run(
    entry.name, entry.filepath ?? null, entry.user, entry.live ? 1 : 0, Date.now()
  );
}

export function deletePlaylist(username, playlistName) {
  db.prepare('DELETE FROM playlists WHERE user = ? AND name = ?').run(username, playlistName);
}

export function renamePlaylist(username, oldName, newName) {
  db.prepare('UPDATE playlists SET name = ? WHERE user = ? AND name = ?').run(newName, username, oldName);
}

export function getPlaylistEntryById(id) {
  const row = db.prepare('SELECT rowid AS id, * FROM playlists WHERE rowid = ?').get(id);
  return row || null;
}

export function removePlaylistEntryById(id) {
  db.prepare('DELETE FROM playlists WHERE rowid = ?').run(id);
}

export function loadPlaylistEntries(username, playlistName) {
  return db.prepare('SELECT rowid AS id, * FROM playlists WHERE user = ? AND name = ? AND filepath IS NOT NULL ORDER BY sort_order ASC, rowid ASC').all(username, playlistName);
}

export function reorderPlaylistEntries(username, playlistName, ids) {
  // ids: array of rowids in the desired new order
  const update = db.prepare('UPDATE playlists SET sort_order = ? WHERE rowid = ? AND user = ? AND name = ?');
  db.prepare('BEGIN').run();
  try {
    ids.forEach((id, idx) => update.run(idx, id, username, playlistName));
    db.prepare('COMMIT').run();
  } catch (e) {
    db.prepare('ROLLBACK').run();
    throw e;
  }
}

// Shared Playlists
export function findSharedPlaylist(playlistId) {
  const row = db.prepare('SELECT rowid AS id, * FROM shared_playlists WHERE playlistId = ?').get(playlistId);
  if (!row) { return null; }
  row.playlist = JSON.parse(row.playlist);
  return row;
}

export function insertSharedPlaylist(item) {
  db.prepare('INSERT INTO shared_playlists (playlistId, playlist, user, expires, token) VALUES (?, ?, ?, ?, ?)').run(
    item.playlistId, JSON.stringify(item.playlist), item.user, item.expires ?? null, item.token
  );
}

export function getAllSharedPlaylists() {
  const rows = db.prepare('SELECT rowid AS id, * FROM shared_playlists').all();
  return rows.map(r => ({ ...r, playlist: JSON.parse(r.playlist) }));
}

export function removeSharedPlaylistById(playlistId) {
  db.prepare('DELETE FROM shared_playlists WHERE playlistId = ?').run(playlistId);
}

export function removeExpiredSharedPlaylists() {
  db.prepare('DELETE FROM shared_playlists WHERE expires IS NOT NULL AND expires < ?').run(Math.floor(Date.now() / 1000));
}

export function removeEternalSharedPlaylists() {
  db.prepare('DELETE FROM shared_playlists WHERE expires IS NULL').run();
}

// ── Scan Errors ─────────────────────────────────────────────────────────────

/**
 * Upsert a scan error.  If an entry with the same guid already exists, its
 * last_seen timestamp and detection count are updated instead of creating a
 * duplicate row.  guid = md5(relativeFilePath + '|' + errorType) so the same
 * problem recurs as count increments rather than flooding the table.
 */
export function insertScanError(guid, filepath, vpath, errorType, errorMsg, stack) {
  const now = Math.floor(Date.now() / 1000);
  const existing = db.prepare('SELECT count FROM scan_errors WHERE guid = ?').get(guid);
  if (existing) {
    // Re-occurrence resets fixed_at and fix_action so a re-broken file becomes
    // unfixed again; also refresh error_msg/stack in case the message changed.
    db.prepare('UPDATE scan_errors SET last_seen = ?, count = count + 1, fixed_at = NULL, fix_action = NULL, error_msg = ?, stack = ? WHERE guid = ?').run(now, errorMsg || '', stack || '', guid);
  } else {
    db.prepare(
      'INSERT INTO scan_errors (guid, filepath, vpath, error_type, error_msg, stack, first_seen, last_seen, count) VALUES (?,?,?,?,?,?,?,?,1)'
    ).run(guid, filepath, vpath, errorType, errorMsg || '', stack || '', now, now);
  }
}

export function getScanErrors(limit = 500) {
  const rows = db.prepare(`
    SELECT se.*,
      CASE WHEN f.filepath IS NOT NULL THEN 1 ELSE 0 END AS file_in_db
    FROM scan_errors se
    LEFT JOIN files f ON f.filepath = se.filepath AND f.vpath = se.vpath
    ORDER BY se.fixed_at DESC NULLS LAST, se.last_seen DESC
    LIMIT ?
  `).all(limit);
  const total = db.prepare('SELECT COUNT(*) AS cnt FROM scan_errors').get().cnt;
  const typeTotals = Object.fromEntries(
    db.prepare('SELECT error_type, COUNT(*) AS cnt FROM scan_errors GROUP BY error_type').all().map(r => [r.error_type, r.cnt])
  );
  return { errors: rows, total, typeTotals };
}

export function getScanErrorsForExport(type) {
  return db.prepare(`
    SELECT se.*,
      CASE WHEN f.filepath IS NOT NULL THEN 1 ELSE 0 END AS file_in_db
    FROM scan_errors se
    LEFT JOIN files f ON f.filepath = se.filepath AND f.vpath = se.vpath
    ${type ? 'WHERE se.error_type = ?' : ''}
    ORDER BY se.fixed_at DESC NULLS LAST, se.last_seen DESC
  `).all(...(type ? [type] : []));
}

export function getScanErrorByGuid(guid) {
  return db.prepare(`
    SELECT se.*,
      CASE WHEN f.filepath IS NOT NULL THEN 1 ELSE 0 END AS file_in_db
    FROM scan_errors se
    LEFT JOIN files f ON f.filepath = se.filepath AND f.vpath = se.vpath
    WHERE se.guid = ?
  `).get(guid) || null;
}

export function clearScanErrors() {
  db.prepare('DELETE FROM scan_errors').run();
}

/** Remove entries whose last_seen is older than retentionHours, plus fixed entries older than 48 h. */
export function pruneScanErrors(retentionHours) {
  const cutoff      = Math.floor(Date.now() / 1000) - retentionHours * 3600;
  const fixedCutoff = Math.floor(Date.now() / 1000) - 48 * 3600;
  db.prepare('DELETE FROM scan_errors WHERE last_seen < ?').run(cutoff);
  db.prepare('DELETE FROM scan_errors WHERE fixed_at IS NOT NULL AND fixed_at < ?').run(fixedCutoff);
}

/** Remove errors for this vpath that were NOT re-encountered in the current scan.
 *  Called at finish-scan — any error whose last_seen < scanStartTs was not triggered
 *  this run, meaning the underlying problem is resolved. */
export function clearResolvedErrors(vpath, scanStartTs) {
  db.prepare('DELETE FROM scan_errors WHERE vpath = ? AND last_seen < ?').run(vpath, scanStartTs);
}

/** Mark a single error as fixed, storing what action was taken. */
export function markScanErrorFixed(guid, fixAction) {
  const now = Math.floor(Date.now() / 1000);
  db.prepare('UPDATE scan_errors SET fixed_at = ?, fix_action = ?, confirmed_at = NULL WHERE guid = ?').run(now, fixAction || null, guid);
}

/**
 * After a successful rescan of a previously-errored file, mark all fixed errors
 * for that filepath+vpath as confirmed OK.  Only touches rows where fixed_at IS
 * NOT NULL (i.e. someone already clicked Fix) — unfixed errors are untouched.
 */
export function confirmScanErrorOk(filepath, vpath) {
  const now = Math.floor(Date.now() / 1000);
  db.prepare(
    'UPDATE scan_errors SET confirmed_at = ? WHERE filepath = ? AND vpath = ? AND fixed_at IS NOT NULL AND confirmed_at IS NULL'
  ).run(now, filepath, vpath);
}

/** Count only actionable errors (unfixed AND file still in library) — used for the sidebar badge. */
export function getScanErrorCount() {
  return db.prepare(`
    SELECT COUNT(*) AS cnt FROM scan_errors se
    INNER JOIN files f ON f.filepath = se.filepath AND f.vpath = se.vpath
    WHERE se.fixed_at IS NULL
  `).get().cnt;
}

// ── Subsonic-specific queries ────────────────────────────────────────────────

export function getFilesByAlbumId(albumId, vpaths, username, opts = {}) {
  const filtered = vpathFilter(vpaths, null);
  if (filtered.length === 0) return [];
  const vIn = inClause('f.vpath', filtered);
  const pf = prefixClause(opts.filepathPrefix, 'f.filepath');
  const rows = db.prepare(`
    SELECT f.rowid AS id, f.*, um.rating, um.starred, um.lp AS lastPlayed, um.pc AS playCount
    FROM files f
    LEFT JOIN user_metadata um ON f.hash = um.hash AND um.user = ?
    WHERE f.album_id = ? AND ${vIn.sql}${pf.sql}
    ORDER BY f.disk, f.track, f.filepath
  `).all(username, albumId, ...vIn.params, ...pf.params);
  return rows.map(mapFileRow);
}

export function getSongByHash(hash, username) {
  // ORDER BY f.rowid makes resolution deterministic: when more than one physical
  // file shares a content hash (duplicate files, or legacy rows), a bare-hash id
  // always maps to the SAME file instead of an arbitrary one. The exact-file case
  // is handled by getSongByRowid via the "<hash>@<rowid>" id format.
  const row = db.prepare(`
    SELECT f.rowid AS id, f.*, um.rating, um.starred, um.lp AS lastPlayed, um.pc AS playCount
    FROM files f
    LEFT JOIN user_metadata um ON f.hash = um.hash AND um.user = ?
    WHERE f.hash = ?
    ORDER BY f.rowid
    LIMIT 1
  `).get(username, hash);
  return row ? mapFileRow(row) : null;
}

// Exact-file lookup by SQLite rowid. Used to resolve the "<hash>@<rowid>" Subsonic
// id form so that two files sharing a content hash each resolve to their own file.
export function getSongByRowid(rowid, username) {
  const rid = Number.parseInt(rowid, 10);
  if (!Number.isInteger(rid)) return null;
  const row = db.prepare(`
    SELECT f.rowid AS id, f.*, um.rating, um.starred, um.lp AS lastPlayed, um.pc AS playCount
    FROM files f
    LEFT JOIN user_metadata um ON f.hash = um.hash AND um.user = ?
    WHERE f.rowid = ?
    LIMIT 1
  `).get(username, rid);
  return row ? mapFileRow(row) : null;
}

// Batch variant of getSongByRowid. Returns Map<rowid, row>.
export function getSongsByRowids(rowids, username) {
  const out = new Map();
  if (!Array.isArray(rowids) || rowids.length === 0) return out;
  const uniq = [...new Set(rowids.map(r => Number.parseInt(r, 10)).filter(Number.isInteger))];
  const chunkSize = 400;
  for (let i = 0; i < uniq.length; i += chunkSize) {
    const chunk = uniq.slice(i, i + chunkSize);
    const placeholders = chunk.map(() => '?').join(',');
    const rows = db.prepare(`
      SELECT f.rowid AS id, f.*, um.rating, um.starred, um.lp AS lastPlayed, um.pc AS playCount
      FROM files f
      LEFT JOIN user_metadata um ON f.hash = um.hash AND um.user = ?
      WHERE f.rowid IN (${placeholders})
    `).all(username, ...chunk);
    for (const row of rows) out.set(row.id, mapFileRow(row));
  }
  return out;
}

// Batch variant of getSongByHash used by Subsonic handlers to avoid N+1 lookups.
// Returns Map<hash, row> for hashes that exist.
export function getSongsByHashes(hashes, username) {
  const out = new Map();
  if (!Array.isArray(hashes) || hashes.length === 0) return out;

  const uniq = [...new Set(hashes.map(String).filter(Boolean))];
  const chunkSize = 400;
  for (let i = 0; i < uniq.length; i += chunkSize) {
    const chunk = uniq.slice(i, i + chunkSize);
    const placeholders = chunk.map(() => '?').join(',');
    const rows = db.prepare(`
      SELECT f.rowid AS id, f.*, um.rating, um.starred, um.lp AS lastPlayed, um.pc AS playCount
      FROM files f
      LEFT JOIN user_metadata um ON f.hash = um.hash AND um.user = ?
      WHERE f.hash IN (${placeholders})
      ORDER BY f.rowid
    `).all(username, ...chunk);
    for (const row of rows) {
      if (!out.has(row.hash)) out.set(row.hash, mapFileRow(row));
    }
  }

  return out;
}

// Batch metadata lookup for one vpath: returns Map<filepath, row>
// where filepath is the relative DB filepath within that vpath.
export function getFilesWithMetadataByPaths(filepaths, vpath, username) {
  const out = new Map();
  if (!Array.isArray(filepaths) || filepaths.length === 0) return out;

  const uniq = [...new Set(filepaths.map(String).filter(Boolean))];
  const chunkSize = 400;
  for (let i = 0; i < uniq.length; i += chunkSize) {
    const chunk = uniq.slice(i, i + chunkSize);
    const placeholders = chunk.map(() => '?').join(',');
    const rows = db.prepare(`
      SELECT f.rowid AS id, f.*, um.rating
      FROM files f
      LEFT JOIN user_metadata um ON f.hash = um.hash AND um.user = ?
      WHERE f.vpath = ? AND f.filepath IN (${placeholders})
    `).all(username, vpath, ...chunk);
    for (const row of rows) out.set(row.filepath, mapFileRow(row));
  }

  return out;
}

/**
 * Resolve a raw coverArt/id string to an aaFile filename.
 * Handles album_id (16-char hex), artist_id (16-char hex), and song hash (32-char hex).
 * Returns null if nothing is found.
 */
export function getAaFileById(id) {
  if (!db || !id) return null;
  let row = db.prepare('SELECT MAX(aaFile) AS aaFile FROM files WHERE album_id = ? AND aaFile IS NOT NULL').get(id);
  if (row?.aaFile) return row.aaFile;
  row = db.prepare('SELECT MAX(aaFile) AS aaFile FROM files WHERE artist_id = ? AND aaFile IS NOT NULL').get(id);
  if (row?.aaFile) return row.aaFile;
  row = db.prepare('SELECT aaFile FROM files WHERE hash = ? AND aaFile IS NOT NULL LIMIT 1').get(id);
  return row?.aaFile || null;
}

// In-memory cache for getAaFileForDir — cleared on scan to stay consistent.
const _aaFileForDirCache = new Map();
export function clearAaFileForDirCache() { _aaFileForDirCache.clear(); }

export function getAaFileForDir(vpath, dirRelPath) {
  if (!db) return null;
  const cacheKey = vpath + '\0' + (dirRelPath || '');
  if (_aaFileForDirCache.has(cacheKey)) return _aaFileForDirCache.get(cacheKey);
  const prefix = dirRelPath ? dirRelPath + '/' : '';
  const escaped = prefix.replaceAll(/[%_\\]/g, String.raw`\$&`);
  const row = db.prepare(
    String.raw`SELECT MAX(aaFile) AS aaFile FROM files WHERE vpath = ? AND filepath LIKE ? ESCAPE '\' AND aaFile IS NOT NULL`
  ).get(vpath, escaped + '%');
  const result = row?.aaFile || null;
  _aaFileForDirCache.set(cacheKey, result);
  return result;
}

export function getStarredSongs(vpaths, username, opts = {}) {
  const filtered = vpathFilter(vpaths, null);
  if (filtered.length === 0) return [];
  const vIn = inClause('f.vpath', filtered);
  const pf = prefixClause(opts.filepathPrefix, 'f.filepath');
  const ip = includePrefixClauses(opts.includeFilepathPrefixes, 'f.vpath', 'f.filepath');
  const rows = db.prepare(`
    SELECT f.rowid AS id, f.*, um.rating, um.starred, um.lp AS lastPlayed, um.pc AS playCount
    FROM user_metadata um
    INNER JOIN files f ON f.hash = um.hash
    WHERE um.user = ? AND um.starred = 1 AND ${vIn.sql}${pf.sql}${ip.sql}
    ORDER BY f.artist COLLATE NOCASE, f.album COLLATE NOCASE, f.disk, f.track
  `).all(username, ...vIn.params, ...pf.params, ...ip.params);
  return rows.map(mapFileRow);
}

export function getStarredAlbums(vpaths, username, opts = {}) {
  const filtered = vpathFilter(vpaths, null);
  if (filtered.length === 0) return [];
  const vIn = inClause('f.vpath', filtered);
  const pf = prefixClause(opts.filepathPrefix, 'f.filepath');
  // Return one representative row per album_id that has at least one starred song
  const rows = db.prepare(`
    SELECT f.rowid AS id, f.*, um.rating, um.starred
    FROM files f
    INNER JOIN user_metadata um ON f.hash = um.hash AND um.user = ?
    WHERE um.starred = 1 AND ${vIn.sql}${pf.sql}
    GROUP BY f.album_id
    ORDER BY f.album COLLATE NOCASE
  `).all(username, ...vIn.params, ...pf.params);
  return rows.map(mapFileRow);
}

export function setStarred(hash, username, starred) {
  const existing = db.prepare('SELECT rowid FROM user_metadata WHERE hash = ? AND user = ?').get(hash, username);
  if (existing) {
    db.prepare('UPDATE user_metadata SET starred = ? WHERE hash = ? AND user = ?').run(starred ? 1 : 0, hash, username);
  } else {
    db.prepare('INSERT INTO user_metadata (hash, user, rating, pc, lp, starred) VALUES (?, ?, NULL, 0, NULL, ?)').run(hash, username, starred ? 1 : 0);
  }
}

export function getRandomSongs(vpaths, username, opts) {
  const filtered = vpathFilter(vpaths, null);
  if (filtered.length === 0) return [];
  const vIn = inClause('f.vpath', filtered);
  const pf = prefixClause(opts.filepathPrefix, 'f.filepath');
  const ip = includePrefixClauses(opts.includeFilepathPrefixes, 'f.vpath', 'f.filepath');
  const limit = Math.min(Number(opts.size) || 10, 500);

  const joinSql = `FROM files f LEFT JOIN user_metadata um ON f.hash = um.hash AND um.user = ?`;
  let whereSql = `WHERE ${vIn.sql}${pf.sql}${ip.sql}`;
  const params = [username, ...vIn.params, ...pf.params, ...ip.params];

  if (opts.genre)    { whereSql += ' AND f.genre = ?';  params.push(opts.genre); }
  if (opts.fromYear) { whereSql += ' AND f.year >= ?';  params.push(Number(opts.fromYear)); }
  if (opts.toYear)   { whereSql += ' AND f.year <= ?';  params.push(Number(opts.toYear)); }

  whereSql = _appendBpmKeyFilters(whereSql, params, opts);

  // COUNT first — avoids loading all matching rows into heap.
  const count = db.prepare(`SELECT COUNT(*) AS n ${joinSql} ${whereSql}`).get(...params).n;
  if (count === 0) return [];

  // Prepare the single-row OFFSET fetch once, reuse for each pick.
  const rowStmt = db.prepare(
    `SELECT f.rowid AS id, f.*, um.rating, um.starred, um.lp AS lastPlayed, um.pc AS playCount ` +
    `${joinSql} ${whereSql} ORDER BY f.rowid LIMIT 1 OFFSET ?`
  );

  const results = [];
  const pickedOffsets = new Set();
  for (let i = 0; i < limit && pickedOffsets.size < count; i++) {
    let offset = Math.floor(Math.random() * count); // NOSONAR: non-security random music selection
    // Collision avoidance — practically never triggers at library scale
    let attempts = 0;
    while (pickedOffsets.has(offset) && attempts < count) {
      offset = Math.floor(Math.random() * count); // NOSONAR: non-security random music selection
      attempts++;
    }
    if (pickedOffsets.has(offset)) break;
    pickedOffsets.add(offset);
    const row = rowStmt.get(...params, offset);
    if (row) results.push(mapFileRow(row));
  }
  return results;
}

export function getAlbumsByArtistId(artistId, vpaths, opts = {}) {
  const filtered = vpathFilter(vpaths, null);
  if (filtered.length === 0) return [];
  const vIn = inClause('vpath', filtered);
  const pf = prefixClause(opts.filepathPrefix);
  const rows = db.prepare(`
    SELECT DISTINCT album_id, artist_id, album, artist,
           MAX(year) AS year, MAX(aaFile) AS aaFile, COUNT(*) AS songCount,
           CAST(SUM(duration) AS INTEGER) AS totalDuration
    FROM files
    WHERE artist_id = ? AND ${vIn.sql}${pf.sql}
    GROUP BY album_id
    ORDER BY year DESC, album COLLATE NOCASE
  `).all(artistId, ...vIn.params, ...pf.params);
  return rows;
}

export function getAlbumStatsByIds(albumIds) {
  if (!albumIds || albumIds.length === 0) return {};
  const placeholders = albumIds.map(() => '?').join(',');
  const rows = db.prepare(`
    SELECT album_id, COUNT(*) AS songCount,
           CAST(SUM(duration) AS INTEGER) AS totalDuration
    FROM files
    WHERE album_id IN (${placeholders})
    GROUP BY album_id
  `).all(...albumIds);
  const map = {};
  for (const r of rows) map[r.album_id] = r;
  return map;
}

export function getAllAlbumIds(vpaths, opts = {}) {
  const filtered = vpathFilter(vpaths, null);
  if (filtered.length === 0) return [];
  const vIn = inClause('vpath', filtered);
  const pf = prefixClause(opts.filepathPrefix);
  const ep = excludePrefixClauses(opts.excludeFilepathPrefixes);
  const ip = includePrefixClauses(opts.includeFilepathPrefixes);
  const limit  = opts.limit  ?? -1;  // -1 = no limit in SQLite
  const offset = opts.offset ?? 0;
  const orderCol = opts.orderBy === 'artist' ? 'artist' : 'album';
  const rows = db.prepare(`
    SELECT DISTINCT album_id, artist_id, album, artist, MAX(album_artist) AS album_artist,
           MAX(year) AS year, MAX(aaFile) AS aaFile, COUNT(*) AS songCount,
           CAST(SUM(duration) AS INTEGER) AS totalDuration, MAX(ts) AS ts
    FROM files
    WHERE ${vIn.sql}${pf.sql}${ep.sql}${ip.sql} AND album IS NOT NULL AND TRIM(REPLACE(REPLACE(REPLACE(album, CHAR(9), ' '), CHAR(10), ' '), CHAR(13), ' ')) != ''
    GROUP BY album_id
    ORDER BY ${orderCol} COLLATE NOCASE
    LIMIT ? OFFSET ?
  `).all(...vIn.params, ...pf.params, ...ep.params, ...ip.params, limit, offset);
  return rows;
}

export function getAllArtistIds(vpaths, opts = {}) {
  const filtered = vpathFilter(vpaths, null);
  if (filtered.length === 0) return [];
  const vIn = inClause('vpath', filtered);
  const pf = prefixClause(opts.filepathPrefix);
  const ep = excludePrefixClauses(opts.excludeFilepathPrefixes);
  const limit  = opts.limit  ?? -1;
  const offset = opts.offset ?? 0;
  const rows = db.prepare(`
    SELECT DISTINCT artist_id, artist, MAX(aaFile) AS aaFile,
           COUNT(DISTINCT album_id) AS albumCount
    FROM files
    WHERE ${vIn.sql}${pf.sql}${ep.sql} AND artist IS NOT NULL AND TRIM(REPLACE(REPLACE(REPLACE(artist, CHAR(9), ' '), CHAR(10), ' '), CHAR(13), ' ')) != ''
    GROUP BY artist_id
    ORDER BY artist COLLATE NOCASE
    LIMIT ? OFFSET ?
  `).all(...vIn.params, ...pf.params, ...ep.params, limit, offset);
  return rows;
}

/**
 * Return the immediate children of a directory within a single vpath.
 * dirRelPath: path relative to vpath root, NO trailing slash.
 *   ""                  → list root of vpath
 *   "12 inches A-Z/A"  → list that sub-folder
 * Returns { dirs: string[], files: row[] }
 */
export function getDirectoryContents(vpath, dirRelPath, username) {
  if (!db) return { dirs: [], files: [] };

  const prefix = dirRelPath ? dirRelPath + '/' : '';
  const escaped = prefix.replaceAll(/[%_\\]/g, String.raw`\$&`);

  let dirRows, fileRows;

  if (prefix) {
    // Sub-directory names + one representative cover art per dir
    dirRows = db.prepare(String.raw`
      SELECT
        substr(filepath, length(?) + 1,
          instr(substr(filepath, length(?) + 1), '/') - 1
        ) AS subdir,
        MAX(aaFile) AS aaFile
      FROM files
      WHERE vpath = ?
        AND filepath LIKE ? ESCAPE '\'
        AND instr(substr(filepath, length(?) + 1), '/') > 0
      GROUP BY subdir
      ORDER BY subdir COLLATE NOCASE
    `).all(prefix, prefix, vpath, escaped + '%', prefix);

    fileRows = db.prepare(String.raw`
      SELECT f.*, um.rating, um.starred, um.lp AS lastPlayed, um.pc AS playCount
      FROM files f
      LEFT JOIN user_metadata um ON um.hash = f.hash AND um.user = ?
      WHERE f.vpath = ?
        AND f.filepath LIKE ? ESCAPE '\'
        AND instr(substr(f.filepath, length(?) + 1), '/') = 0
      ORDER BY f.track, f.title COLLATE NOCASE
    `).all(username || '', vpath, escaped + '%', prefix);
  } else {
    // Root of vpath: no LIKE filter needed
    dirRows = db.prepare(`
      SELECT
        substr(filepath, 1, instr(filepath, '/') - 1) AS subdir,
        MAX(aaFile) AS aaFile
      FROM files
      WHERE vpath = ?
        AND instr(filepath, '/') > 0
      GROUP BY subdir
      ORDER BY subdir COLLATE NOCASE
    `).all(vpath);

    fileRows = db.prepare(`
      SELECT f.*, um.rating, um.starred, um.lp AS lastPlayed, um.pc AS playCount
      FROM files f
      LEFT JOIN user_metadata um ON um.hash = f.hash AND um.user = ?
      WHERE f.vpath = ?
        AND instr(f.filepath, '/') = 0
      ORDER BY f.track, f.title COLLATE NOCASE
    `).all(username || '', vpath);
  }

  return {
    dirs: dirRows.map(r => r.subdir ? { name: r.subdir, aaFile: r.aaFile || null } : null).filter(Boolean),
    files: fileRows,
  };
}

// ── Radio Stations ────────────────────────────────────────────
export function getRadioStations(username) {
  return db.prepare('SELECT * FROM radio_stations WHERE user = ? ORDER BY sort_order, id').all(username);
}
export function createRadioStation(username, data) {
  const r = db.prepare(
    'INSERT INTO radio_stations (user, name, genre, country, link_a, link_b, link_c, img) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  ).run(username, data.name, data.genre || null, data.country || null, data.link_a || null, data.link_b || null, data.link_c || null, data.img || null);
  return r.lastInsertRowid;
}
export function updateRadioStation(id, username, data) {
  const r = db.prepare(
    'UPDATE radio_stations SET name=?, genre=?, country=?, link_a=?, link_b=?, link_c=?, img=? WHERE id=? AND user=?'
  ).run(data.name, data.genre || null, data.country || null, data.link_a || null, data.link_b || null, data.link_c || null, data.img || null, id, username);
  return r.changes > 0;
}
export function deleteRadioStation(id, username) {
  const r = db.prepare('DELETE FROM radio_stations WHERE id=? AND user=?').run(id, username);
  return r.changes > 0;
}
export function getRadioStationImgUsageCount(imgFilename) {
  return db.prepare('SELECT COUNT(*) AS cnt FROM radio_stations WHERE img=?').get(imgFilename)?.cnt ?? 0;
}
// ── Radio Schedules ──────────────────────────────────────────
export function getRadioSchedules(username) {
  return db.prepare('SELECT * FROM radio_schedules WHERE username=? ORDER BY created_at DESC').all(username);
}
export function createRadioSchedule(data) {
  db.prepare(
    'INSERT INTO radio_schedules (id,username,station_name,stream_url,art_file,vpath,start_time,start_date,duration_min,recurrence,recur_days,description,enabled,created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,1,?)'
  ).run(data.id, data.username, data.station_name, data.stream_url, data.art_file || null, data.vpath, data.start_time, data.start_date || null, data.duration_min, data.recurrence, data.recur_days || null, data.description || null, data.created_at);
  return data.id;
}
export function deleteRadioSchedule(id, username) {
  return db.prepare('DELETE FROM radio_schedules WHERE id=? AND username=?').run(id, username).changes > 0;
}
export function toggleRadioSchedule(id, username, enabled) {
  return db.prepare('UPDATE radio_schedules SET enabled=? WHERE id=? AND username=?').run(enabled, id, username).changes > 0;
}
export function toggleRadioScheduleById(id, enabled) {
  return db.prepare('UPDATE radio_schedules SET enabled=? WHERE id=?').run(enabled, id).changes > 0;
}
export function getAllEnabledRadioSchedules() {
  return db.prepare('SELECT * FROM radio_schedules WHERE enabled=1').all();
}

export function reorderRadioStations(username, orderedIds) {
  const update = db.prepare('UPDATE radio_stations SET sort_order=? WHERE id=? AND user=?');
  db.exec('BEGIN');
  try {
    orderedIds.forEach((id, idx) => update.run(idx, id, username));
    db.exec('COMMIT');
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
}

// ── Podcast Feeds ─────────────────────────────────────────────
export function getPodcastFeeds(username) {
  return db.prepare(`
    SELECT f.*,
      (SELECT COUNT(*) FROM podcast_episodes e WHERE e.feed_id = f.id) AS episode_count,
      (SELECT MAX(e.pub_date) FROM podcast_episodes e WHERE e.feed_id = f.id AND e.pub_date IS NOT NULL) AS latest_pub_date
    FROM podcast_feeds f WHERE f.user = ? ORDER BY f.sort_order ASC, f.created_at DESC
  `).all(username);
}

export function reorderPodcastFeeds(username, orderedIds) {
  const update = db.prepare('UPDATE podcast_feeds SET sort_order=? WHERE id=? AND user=?');
  db.exec('BEGIN');
  try {
    orderedIds.forEach((id, idx) => update.run(idx, id, username));
    db.exec('COMMIT');
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
}

export function getPodcastFeed(id, username) {
  const row = db.prepare(`
    SELECT f.*,
      (SELECT COUNT(*) FROM podcast_episodes e WHERE e.feed_id = f.id) AS episode_count,
      (SELECT MAX(e.pub_date) FROM podcast_episodes e WHERE e.feed_id = f.id AND e.pub_date IS NOT NULL) AS latest_pub_date
    FROM podcast_feeds f WHERE f.id = ? AND f.user = ?
  `).get(id, username);
  return row || null;
}

export function createPodcastFeed(username, data) {
  const now = Math.floor(Date.now() / 1000);
  const r = db.prepare(
    'INSERT INTO podcast_feeds (user, url, title, description, img, author, language, last_fetched, created_at) VALUES (?,?,?,?,?,?,?,?,?)'
  ).run(username, data.url, data.title || null, data.description || null, data.img || null, data.author || null, data.language || null, data.last_fetched || now, now);
  return Number(r.lastInsertRowid);
}

export function deletePodcastFeed(id, username) {
  db.prepare('DELETE FROM podcast_episodes WHERE feed_id = ?').run(id);
  db.prepare('DELETE FROM podcast_feeds WHERE id = ? AND user = ?').run(id, username);
}

export function updatePodcastFeedFetched(id, username, ts) {
  db.prepare('UPDATE podcast_feeds SET last_fetched = ? WHERE id = ? AND user = ?').run(ts, id, username);
}
export function updatePodcastFeedTitle(id, username, title) {
  db.prepare('UPDATE podcast_feeds SET title = ? WHERE id = ? AND user = ?').run(title, id, username);
}
export function updatePodcastFeedImg(id, username, img) {
  db.prepare('UPDATE podcast_feeds SET img = ? WHERE id = ? AND user = ?').run(img, id, username);
}
export function updatePodcastFeedUrl(id, username, url) {
  db.prepare('UPDATE podcast_feeds SET url = ? WHERE id = ? AND user = ?').run(url, id, username);
}

export function getPodcastFeedImgUsageCount(img) {
  return db.prepare('SELECT COUNT(*) AS cnt FROM podcast_feeds WHERE img = ?').get(img)?.cnt ?? 0;
}

// ── Podcast Episodes ──────────────────────────────────────────
export function getPodcastEpisode(id) {
  return db.prepare('SELECT * FROM podcast_episodes WHERE id = ?').get(id);
}

export function getPodcastEpisodes(feedId) {
  return db.prepare(
    'SELECT * FROM podcast_episodes WHERE feed_id = ? ORDER BY pub_date DESC, id DESC'
  ).all(feedId);
}

export function upsertPodcastEpisodes(feedId, episodes) {
  const now = Math.floor(Date.now() / 1000);
  const stmt = db.prepare(`
    INSERT INTO podcast_episodes (feed_id, guid, title, description, audio_url, pub_date, duration_secs, img, created_at)
    VALUES (?,?,?,?,?,?,?,?,?)
    ON CONFLICT(feed_id, guid) DO UPDATE SET
      title=excluded.title, description=excluded.description,
      audio_url=excluded.audio_url, pub_date=excluded.pub_date,
      duration_secs=excluded.duration_secs, img=excluded.img
  `);
  db.exec('BEGIN');
  try {
    for (const ep of episodes) {
      stmt.run(feedId, ep.guid, ep.title || null, ep.description || null, ep.audio_url,
        ep.pub_date || null, ep.duration_secs || 0, ep.img || null, now);
    }
    db.exec('COMMIT');
  } catch (e) { db.exec('ROLLBACK'); throw e; }
}

export function saveEpisodeProgress(episodeId, feedId, position, played) {
  db.prepare(
    'UPDATE podcast_episodes SET play_position = ?, played = COALESCE(?, played) WHERE id = ? AND feed_id = ?'
  ).run(position, played == null ? null : (played ? 1 : 0), episodeId, feedId);
}

// ── Smart Playlists ──────────────────────────────────────────────────────────

function _applyPlayedStatusFilter(sql, params, filters) {
  if (filters.playedStatus === 'never') {
    sql += ' AND (um.pc IS NULL OR um.pc = 0)';
  } else if (filters.playedStatus === 'played') {
    sql += ' AND um.pc > 0';
  } else if (filters.minPlayCount > 0) {
    sql += ' AND um.pc >= ?';
    params.push(Number(filters.minPlayCount));
  }
  return sql;
}

function _buildSmartPlaylistQuery(filters, vpaths, username, countOnly, ignoreVPaths, filepathPrefix, includeFilepathPrefixes) {
  const filtered = vpathFilter(vpaths, ignoreVPaths || null);
  if (filtered.length === 0) return null;
  const vIn = inClause('f.vpath', filtered);
  const ip = includePrefixClauses(includeFilepathPrefixes, 'f.vpath', 'f.filepath');
  const params = [username, ...vIn.params, ...ip.params];
  let whereSql = `WHERE ${vIn.sql}${ip.sql}`;

  if (filepathPrefix && typeof filepathPrefix === 'string') {
    whereSql += String.raw` AND f.filepath LIKE ? ESCAPE '\'`;
    params.push(filepathPrefix.replaceAll(/[%_\\]/g, String.raw`\$&`) + '%');
  }

  if (filters.genres && filters.genres.length > 0) {
    const gIn = inClause('f.genre', filters.genres);
    whereSql += ` AND ${gIn.sql}`;
    params.push(...gIn.params);
  }
  if (filters.yearFrom) { whereSql += ' AND f.year >= ?'; params.push(Number(filters.yearFrom)); }
  if (filters.yearTo)   { whereSql += ' AND f.year <= ?'; params.push(Number(filters.yearTo)); }
  if (filters.minRating > 0) {
    whereSql += ' AND COALESCE(um.rating,0) >= ?';
    params.push(Number(filters.minRating));
  }
  whereSql = _applyPlayedStatusFilter(whereSql, params, filters);
  if (filters.starred) { whereSql += ' AND um.starred = 1'; }
  if (filters.artistSearch?.trim()) {
    whereSql += ' AND f.artist LIKE ? COLLATE NOCASE';
    params.push(`%${filters.artistSearch.trim()}%`);
  }

  const joinSql = 'FROM files f LEFT JOIN user_metadata um ON f.hash = um.hash AND um.user = ?';
  return { joinSql, whereSql, params };
}

const _SORT_MAP = {
  artist:      'f.artist COLLATE NOCASE, f.album COLLATE NOCASE, COALESCE(f.disk,0), COALESCE(f.track,0)',
  album:       'f.album COLLATE NOCASE, COALESCE(f.disk,0), COALESCE(f.track,0)',
  year_asc:    'f.year ASC, f.artist COLLATE NOCASE',
  year_desc:   'f.year DESC, f.artist COLLATE NOCASE',
  rating:      'COALESCE(um.rating,0) DESC, f.artist COLLATE NOCASE',
  play_count:  'COALESCE(um.pc,0) DESC, f.artist COLLATE NOCASE',
  last_played: 'um.lp DESC, f.artist COLLATE NOCASE',
  random:      'RANDOM()',
};

export function runSmartPlaylist(filters, sort, limitN, vpaths, username, ignoreVPaths, filepathPrefix, includeFilepathPrefixes) {
  const q = _buildSmartPlaylistQuery(filters, vpaths, username, false, ignoreVPaths, filepathPrefix, includeFilepathPrefixes);
  if (!q) return [];
  const orderSql = 'ORDER BY ' + (_SORT_MAP[sort] || _SORT_MAP.artist);
  const limit = Math.min(Number(limitN) || 100, 1000);
  const rows = db.prepare(
    `SELECT f.rowid AS id, f.*, COALESCE(um.rating,0) AS rating, COALESCE(um.starred,0) AS starred, um.lp AS lastPlayed, COALESCE(um.pc,0) AS playCount ` +
    `${q.joinSql} ${q.whereSql} ${orderSql} LIMIT ?`
  ).all(...q.params, limit);
  return rows.map(mapFileRow);
}

export function countSmartPlaylist(filters, vpaths, username, ignoreVPaths, filepathPrefix, includeFilepathPrefixes) {
  const q = _buildSmartPlaylistQuery(filters, vpaths, username, true, ignoreVPaths, filepathPrefix, includeFilepathPrefixes);
  if (!q) return 0;
  return db.prepare(`SELECT COUNT(*) AS n ${q.joinSql} ${q.whereSql}`).get(...q.params).n;
}

export function getSmartPlaylists(username) {
  return db.prepare('SELECT * FROM smart_playlists WHERE user = ? ORDER BY name COLLATE NOCASE').all(username)
    .map(r => ({ ...r, filters: JSON.parse(r.filters) }));
}

export function getSmartPlaylist(id, username) {
  const r = db.prepare('SELECT * FROM smart_playlists WHERE id = ? AND user = ?').get(id, username);
  if (!r) return null;
  return { ...r, filters: JSON.parse(r.filters) };
}

export function saveSmartPlaylist(username, name, filters, sort, limitN) {
  const result = db.prepare(
    'INSERT INTO smart_playlists (user, name, filters, sort, limit_n, created) VALUES (?,?,?,?,?,?)'
  ).run(username, name, JSON.stringify(filters), sort, limitN, Math.floor(Date.now() / 1000));
  return result.lastInsertRowid;
}

export function updateSmartPlaylist(id, username, data) {
  const existing = db.prepare('SELECT id FROM smart_playlists WHERE id = ? AND user = ?').get(id, username);
  if (!existing) return false;
  db.prepare('UPDATE smart_playlists SET name = ?, filters = ?, sort = ?, limit_n = ? WHERE id = ? AND user = ?')
    .run(data.name, JSON.stringify(data.filters), data.sort, data.limit_n, id, username);
  return true;
}

export function deleteSmartPlaylist(id, username) {
  const result = db.prepare('DELETE FROM smart_playlists WHERE id = ? AND user = ?').run(id, username);
  return result.changes > 0;
}

// ── Genre Groups (admin-configured display groupings) ─────────────────────
export function getGenreGroups() {
  const row = db.prepare('SELECT groups FROM genre_groups WHERE id = 1').get();
  if (!row) return [];
  try { return JSON.parse(row.groups); } catch { return []; }
}

export function saveGenreGroups(groups) {
  db.prepare('INSERT INTO genre_groups(id, groups) VALUES(1,?) ON CONFLICT(id) DO UPDATE SET groups=excluded.groups')
    .run(JSON.stringify(groups));
}

// ── Genre family rules (Auto-DJ) ──────────────────────────────────────────
export function getGenreFamilyProfiles() {
  return db.prepare(`
    SELECT p.id, p.name, p.active, p.ts,
      (SELECT COUNT(*) FROM genre_family_rules r WHERE r.profile = p.id AND r.status = 'approved') AS approved,
      (SELECT COUNT(*) FROM genre_family_rules r WHERE r.profile = p.id AND r.status = 'proposed') AS proposed
    FROM genre_family_profiles p ORDER BY p.id`).all();
}

export function activeGenreFamilyProfile() {
  return db.prepare('SELECT id FROM genre_family_profiles WHERE active = 1 ORDER BY id LIMIT 1').get()?.id
    ?? db.prepare('SELECT id FROM genre_family_profiles ORDER BY id LIMIT 1').get()?.id ?? 1;
}

export function createGenreFamilyProfile(name, copyFrom) {
  db.exec('BEGIN');
  try {
    const id = Number(db.prepare('INSERT INTO genre_family_profiles (name, active, ts) VALUES (?, 0, ?)').run(name, Date.now()).lastInsertRowid);
    if (copyFrom) {
      db.prepare(`INSERT INTO genre_family_rules (profile, kind, key, label, family, status, proposed_family, confidence, note, source, ts)
        SELECT ?, kind, key, label, family, status, proposed_family, confidence, note, source, ts FROM genre_family_rules WHERE profile = ?`).run(id, copyFrom);
    }
    db.exec('COMMIT');
    return id;
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
}

export function renameGenreFamilyProfile(id, name) {
  return db.prepare('UPDATE genre_family_profiles SET name = ? WHERE id = ?').run(name, id).changes;
}

export function activateGenreFamilyProfile(id) {
  db.exec('BEGIN');
  try {
    const found = db.prepare('UPDATE genre_family_profiles SET active = CASE WHEN id = ? THEN 1 ELSE 0 END').run(id).changes;
    db.exec('COMMIT');
    return found;
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
}

export function deleteGenreFamilyProfile(id) {
  db.exec('BEGIN');
  try {
    db.prepare('DELETE FROM genre_family_rules WHERE profile = ?').run(id);
    const changes = db.prepare('DELETE FROM genre_family_profiles WHERE id = ? AND active = 0').run(id).changes;
    db.exec('COMMIT');
    return changes;
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
}

export function getGenreFamilyRules(status, profile = activeGenreFamilyProfile()) {
  if (status) return db.prepare('SELECT * FROM genre_family_rules WHERE profile = ? AND status = ? ORDER BY kind, key').all(profile, status);
  return db.prepare('SELECT * FROM genre_family_rules WHERE profile = ? ORDER BY kind, key').all(profile);
}

// Proposals never touch an approved rule; re-proposing refreshes a proposal.
export function proposeGenreFamilyRules(rows, profile = activeGenreFamilyProfile()) {
  const stmt = db.prepare(`
    INSERT INTO genre_family_rules (profile, kind, key, label, family, status, proposed_family, confidence, note, source, ts)
    VALUES (?, ?, ?, ?, NULL, 'proposed', ?, ?, ?, ?, ?)
    ON CONFLICT(profile, kind, key) DO UPDATE SET
      label = excluded.label, proposed_family = excluded.proposed_family, confidence = excluded.confidence,
      note = excluded.note, source = excluded.source, ts = excluded.ts
    WHERE genre_family_rules.status != 'approved'`);
  const now = Date.now();
  let changes = 0;
  db.exec('BEGIN');
  try {
    for (const r of rows) changes += stmt.run(profile, r.kind, r.key, r.label ?? null, r.family, r.confidence ?? null, r.note ?? null, r.source ?? null, now).changes;
    db.exec('COMMIT');
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
  return changes;
}

// family: a family approves (the proposal, if any, is kept so it can be
// undone), 'undo' puts an approved rule back to its proposal (or drops it when
// there was none), 'none' removes the rule altogether.
export function approveGenreFamilyRules(items, profile = activeGenreFamilyProfile()) {
  const upsert = db.prepare(`
    INSERT INTO genre_family_rules (profile, kind, key, label, family, status, source, ts)
    VALUES (?, ?, ?, ?, ?, 'approved', 'admin', ?)
    ON CONFLICT(profile, kind, key) DO UPDATE SET family = excluded.family, status = 'approved', label = COALESCE(excluded.label, label), ts = excluded.ts`);
  const remove = db.prepare('DELETE FROM genre_family_rules WHERE profile = ? AND kind = ? AND key = ?');
  const revert = db.prepare(`UPDATE genre_family_rules SET status = 'proposed', family = NULL, ts = ? WHERE profile = ? AND kind = ? AND key = ? AND proposed_family IS NOT NULL`);
  const dropBare = db.prepare('DELETE FROM genre_family_rules WHERE profile = ? AND kind = ? AND key = ? AND proposed_family IS NULL');
  const now = Date.now();
  db.exec('BEGIN');
  try {
    for (const it of items) {
      if (it.family === 'none') remove.run(profile, it.kind, it.key);
      else if (it.family === 'undo') { revert.run(now, profile, it.kind, it.key); dropBare.run(profile, it.kind, it.key); }
      else upsert.run(profile, it.kind, it.key, it.label ?? null, it.family, now);
    }
    db.exec('COMMIT');
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
}

export function deleteGenreFamilyRules({ kind, status, profile = activeGenreFamilyProfile() } = {}) {
  const where = ['profile = ?'];
  const params = [profile];
  if (kind) { where.push('kind = ?'); params.push(kind); }
  if (status) { where.push('status = ?'); params.push(status); }
  return db.prepare(`DELETE FROM genre_family_rules WHERE ${where.join(' AND ')}`).run(...params).changes;
}

// Every file's folder + tag, for folder statistics (admin action, not a hot path).
export function getFolderGenreRows(vpaths) {
  if (!vpaths?.length) return [];
  const vIn = inClause('vpath', vpaths);
  return db.prepare(`SELECT vpath, filepath, genre, bpm, artist, title FROM files WHERE ${vIn.sql}`).all(...vIn.params);
}

// Tempo per raw genre tag, for the model's genre proposals and the AI DJ's library summary.
export function getGenreBpm(vpaths) {
  if (!vpaths?.length) return [];
  const vIn = inClause('vpath', vpaths);
  return db.prepare(`SELECT genre, AVG(bpm) AS bpmAvg, COUNT(bpm) AS bpmN FROM files WHERE ${vIn.sql} AND genre IS NOT NULL AND genre != '' AND bpm IS NOT NULL GROUP BY genre`).all(...vIn.params);
}

// ── AI-assist usage (monthly budget) ───────────────────────────────────────
export function getAiUsage(month) {
  return db.prepare('SELECT * FROM ai_usage WHERE month = ?').get(month)
    || { month, calls: 0, input_tokens: 0, output_tokens: 0, usd: 0 };
}

export function addAiUsage(month, { calls, inputTokens, outputTokens, usd }) {
  db.prepare(`
    INSERT INTO ai_usage (month, calls, input_tokens, output_tokens, usd) VALUES (?, ?, ?, ?, ?)
    ON CONFLICT(month) DO UPDATE SET calls = calls + excluded.calls, input_tokens = input_tokens + excluded.input_tokens,
      output_tokens = output_tokens + excluded.output_tokens, usd = usd + excluded.usd`)
    .run(month, calls, inputTokens, outputTokens, usd);
}

// ── AI DJ (queue builder) ───────────────────────────────────────────────────
// What the library looks like in numbers — the only library context the
// model gets: counts, decades, tempo coverage, the biggest artists, genres and
// top-level folders. No file names, no users, no play history.
export function getLibraryProfile(vpaths, opts = {}) {
  const filtered = vpathFilter(vpaths, opts.ignoreVPaths);
  if (filtered.length === 0) return null;
  const vIn = inClause('vpath', filtered);
  const ep = excludePrefixClauses(opts.excludeFilepathPrefixes);
  const ip = includePrefixClauses(opts.includeFilepathPrefixes);
  const where = `WHERE ${vIn.sql}${ep.sql}${ip.sql}`;
  const params = [...vIn.params, ...ep.params, ...ip.params];
  const q = (sql, extra = []) => db.prepare(sql).all(...params, ...extra);
  const totals = db.prepare(`
    SELECT COUNT(*) AS total, COUNT(bpm) AS withBpm, COUNT(musical_key) AS withKey, COUNT(year) AS withYear,
           SUM(CASE WHEN genre IS NOT NULL AND genre != '' THEN 1 ELSE 0 END) AS withGenre, AVG(duration) AS avgDuration
    FROM files ${where}`).get(...params);
  return {
    ...totals,
    avgDuration: totals.avgDuration || null,
    decades: q(`SELECT (year / 10) * 10 AS decade, COUNT(*) AS cnt FROM files ${where} AND year BETWEEN 1900 AND 2100 GROUP BY decade ORDER BY decade`),
    bpmBuckets: q(`SELECT (bpm / 10) * 10 AS bucket, COUNT(*) AS cnt FROM files ${where} AND bpm BETWEEN 60 AND 220 GROUP BY bucket ORDER BY bucket`),
    artists: q(`SELECT artist, COUNT(*) AS cnt FROM files ${where} AND artist IS NOT NULL AND artist != '' GROUP BY artist ORDER BY cnt DESC LIMIT ?`, [opts.artistLimit ?? 400]),
    folders: q(`SELECT vpath, substr(filepath, 1, instr(filepath, '/') - 1) AS folder, COUNT(*) AS cnt FROM files ${where} AND instr(filepath, '/') > 0 GROUP BY vpath, folder ORDER BY cnt DESC LIMIT ?`, [opts.folderLimit ?? 80]),
    // second level: "Labels/Strictly Rhythm", "12 inches/12 Inch Classics on CD"
    folders2: q(`SELECT vpath, substr(filepath, 1, instr(filepath, '/') - 1) || '/' || substr(substr(filepath, instr(filepath, '/') + 1), 1, instr(substr(filepath, instr(filepath, '/') + 1), '/') - 1) AS folder, COUNT(*) AS cnt
      FROM files ${where} AND instr(filepath, '/') > 0 AND instr(substr(filepath, instr(filepath, '/') + 1), '/') > 0 GROUP BY vpath, folder ORDER BY cnt DESC LIMIT ?`, [opts.folder2Limit ?? 120]),
    genreBpm: q(`SELECT genre, AVG(bpm) AS bpmAvg, COUNT(bpm) AS bpmN FROM files ${where} AND genre IS NOT NULL AND genre != '' AND bpm IS NOT NULL GROUP BY genre`),
  };
}

// What the library holds for one phrase of a listener's request ("grandmix
// 1983"): an exact FTS phrase over title, artist, album and file name, so the
// AI DJ's brief is grounded in what exists before the model writes it.
export function getPhraseHits(vpaths, opts = {}, phrase, limit = 300) {
  const filtered = vpathFilter(vpaths, opts.ignoreVPaths);
  if (filtered.length === 0 || !String(phrase || '').trim()) return { total: 0, rows: [] };
  const vIn = inClause('f.vpath', filtered);
  const ep = excludePrefixClauses(opts.excludeFilepathPrefixes, 'f.vpath', 'f.filepath');
  const ip = includePrefixClauses(opts.includeFilepathPrefixes, 'f.vpath', 'f.filepath');
  const where = `FROM fts_files ft JOIN files f ON f.rowid = ft.rowid WHERE ${vIn.sql}${ep.sql}${ip.sql} AND ft.fts_files MATCH ?`;
  const params = [...vIn.params, ...ep.params, ...ip.params, `"${escapeFts(phrase)}"`];
  const total = db.prepare(`SELECT COUNT(*) AS c ${where}`).get(...params).c;
  const rows = total ? db.prepare(`SELECT f.vpath, f.filepath, f.title, f.artist, f.album ${where} LIMIT ?`).all(...params, limit) : [];
  return { total, rows };
}

// Titles of the form "<name> <year>" ("Grandmix 1983", "Jaarmix 1991"): the
// series a library holds, so a name + year is read as a title, not an era.
export function getTitleYears(vpaths, opts = {}) {
  const filtered = vpathFilter(vpaths, opts.ignoreVPaths);
  if (filtered.length === 0) return [];
  const vIn = inClause('vpath', filtered);
  const ep = excludePrefixClauses(opts.excludeFilepathPrefixes);
  const ip = includePrefixClauses(opts.includeFilepathPrefixes);
  return db.prepare(`SELECT title, COUNT(*) AS cnt FROM files WHERE ${vIn.sql}${ep.sql}${ip.sql} AND title GLOB '*[12][09][0-9][0-9]*' GROUP BY title`).all(...vIn.params, ...ep.params, ...ip.params);
}

// ── Library notes (what each folder is) ────────────────────────────────────
function mapNote(r) {
  let aliases = [];
  try { aliases = JSON.parse(r.aliases || '[]'); } catch { aliases = []; }
  return { ...r, name: r.folder.split('/').pop(), aliases: Array.isArray(aliases) ? aliases : [] };
}
export function getLibraryNotes() {
  return db.prepare('SELECT * FROM ai_library_notes ORDER BY depth, n DESC').all().map(mapNote);
}
// Model-written notes; a row the admin edited keeps the admin's text.
export function putLibraryNotes(items) {
  const stmt = db.prepare(`INSERT INTO ai_library_notes (key, vpath, folder, depth, kind, note, aliases, ask, n, source, ts)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'ai', ?)
    ON CONFLICT(key) DO UPDATE SET kind = excluded.kind, note = excluded.note, aliases = excluded.aliases, ask = excluded.ask, n = excluded.n, ts = excluded.ts
    WHERE ai_library_notes.source != 'edited'`);
  const now = Date.now();
  db.exec('BEGIN');
  try {
    for (const it of items) stmt.run(it.key, it.vpath, it.folder, it.depth, it.kind, it.note, JSON.stringify(it.aliases || []), it.ask || '', it.n || 0, now);
    db.exec('COMMIT');
  } catch (e) { db.exec('ROLLBACK'); throw e; }
  return items.length;
}
export function editLibraryNote(key, { kind, note, aliases, ask }) {
  return db.prepare("UPDATE ai_library_notes SET kind = ?, note = ?, aliases = ?, ask = ?, source = 'edited', ts = ? WHERE key = ?")
    .run(kind, note, JSON.stringify(aliases || []), ask || '', Date.now(), key).changes > 0;
}
export function deleteLibraryNote(key) {
  return db.prepare('DELETE FROM ai_library_notes WHERE key = ?').run(key).changes > 0;
}
export function clearLibraryNotes({ keepEdited = true } = {}) {
  return db.prepare(keepEdited ? "DELETE FROM ai_library_notes WHERE source != 'edited'" : 'DELETE FROM ai_library_notes').run().changes;
}
// What the digest is built from: every file with what its tags say about it.
export function getFolderDigestRows(vpaths, opts = {}) {
  const filtered = vpathFilter(vpaths, opts.ignoreVPaths);
  if (filtered.length === 0) return [];
  const vIn = inClause('vpath', filtered);
  return db.prepare(`SELECT vpath, filepath, artist, album, genre, year, duration FROM files WHERE ${vIn.sql} AND instr(filepath, '/') > 0`).all(...vIn.params);
}

// Every path in scope, for chart detection (util/ai-charts.js): which folders
// hold numbered lists.
export function getFilePaths(vpaths, opts = {}) {
  const filtered = vpathFilter(vpaths, opts.ignoreVPaths);
  if (filtered.length === 0) return [];
  const vIn = inClause('vpath', filtered);
  const ep = excludePrefixClauses(opts.excludeFilepathPrefixes);
  const ip = includePrefixClauses(opts.includeFilepathPrefixes);
  return db.prepare(`SELECT vpath, filepath FROM files WHERE ${vIn.sql}${ep.sql}${ip.sql} AND instr(filepath, '/') > 0`).all(...vIn.params, ...ep.params, ...ip.params);
}

// Candidate pool for one AI DJ build. Every filter is a hard scope filter the
// brief asked for; taste, order and spacing are decided afterwards in
// util/ai-queue.js. Random order with a LIMIT keeps one build bounded however
// loose the brief is.
export function getQueueCandidates(vpaths, username, opts = {}) {
  const filtered = vpathFilter(vpaths, opts.ignoreVPaths);
  if (filtered.length === 0) return [];
  const vIn = inClause('f.vpath', filtered);
  const ep = excludePrefixClauses(opts.excludeFilepathPrefixes, 'f.vpath', 'f.filepath');
  const ip = includePrefixClauses(opts.includeFilepathPrefixes, 'f.vpath', 'f.filepath');
  const pf = prefixClause(opts.filepathPrefix, 'f.filepath');
  let sql = `
    SELECT f.rowid AS id, f.*, um.rating, um.pc, um.lp, um.pc AS playCount, um.lp AS lastPlayed
    FROM files f
    LEFT JOIN user_metadata um ON f.hash = um.hash AND um.user = ?
    WHERE ${vIn.sql}${ep.sql}${ip.sql}${pf.sql}`;
  const params = [username, ...vIn.params, ...ep.params, ...ip.params, ...pf.params];

  const minRating = Number(opts.minRating);
  if (minRating >= 1 && minRating <= 10) { sql += ' AND um.rating >= ?'; params.push(minRating); }
  if (opts.yearFrom != null || opts.yearTo != null) {
    const range = [];
    if (opts.yearFrom != null) { range.push('f.year >= ?'); }
    if (opts.yearTo != null) { range.push('f.year <= ?'); }
    sql += opts.allowUnknownYear ? ` AND (f.year IS NULL OR (${range.join(' AND ')}))` : ` AND (${range.join(' AND ')})`;
    if (opts.yearFrom != null) params.push(Number(opts.yearFrom));
    if (opts.yearTo != null) params.push(Number(opts.yearTo));
  }
  if (opts.bpmFrom != null || opts.bpmTo != null) {
    const range = [];
    if (opts.bpmFrom != null) { range.push('f.bpm >= ?'); }
    if (opts.bpmTo != null) { range.push('f.bpm <= ?'); }
    sql += ` AND (f.bpm IS NULL OR (${range.join(' AND ')}))`;
    if (opts.bpmFrom != null) params.push(Number(opts.bpmFrom));
    if (opts.bpmTo != null) params.push(Number(opts.bpmTo));
  }
  if (opts.untaggedOnly) {
    sql += ` AND (f.genre IS NULL OR f.genre = '')`;
  } else if (Array.isArray(opts.genreRawStrings) && opts.genreRawStrings.length > 0) {
    sql += ` AND f.genre IN (${opts.genreRawStrings.map(() => '?').join(',')})`;
    params.push(...opts.genreRawStrings);
  }
  if (Array.isArray(opts.excludeGenreRawStrings) && opts.excludeGenreRawStrings.length > 0) {
    sql += ` AND (f.genre IS NULL OR f.genre NOT IN (${opts.excludeGenreRawStrings.map(() => '?').join(',')}))`;
    params.push(...opts.excludeGenreRawStrings);
  }
  if (Array.isArray(opts.artists) && opts.artists.length > 0) {
    const aIn = inClause('f.artist', opts.artists);
    sql += ` AND ${aIn.sql}`;
    params.push(...aIn.params);
  }
  if (Array.isArray(opts.ignoreArtists) && opts.ignoreArtists.length > 0) {
    sql += ` AND REPLACE(LOWER(COALESCE(f.artist, '')), '.', '') NOT IN (${opts.ignoreArtists.map(() => '?').join(',')})`;
    params.push(...opts.ignoreArtists.map(a => String(a).toLowerCase().replaceAll('.', '')));
  }
  if (Array.isArray(opts.folderPrefixes) && opts.folderPrefixes.length > 0) {
    sql += ' AND (' + opts.folderPrefixes.map(() => String.raw`(f.vpath = ? AND f.filepath LIKE ? ESCAPE '\')`).join(' OR ') + ')';
    for (const { vpath, prefix } of opts.folderPrefixes) params.push(vpath, prefix.replaceAll(/[%_\\]/g, String.raw`\$&`) + '%');
  }
  const like = v => '%' + String(v).replaceAll(/[%_\\]/g, String.raw`\$&`) + '%';
  // song titles the listener named: any of them, in the title
  if (Array.isArray(opts.titles) && opts.titles.length > 0) {
    sql += ' AND (' + opts.titles.map(() => String.raw`f.title LIKE ? ESCAPE '\'`).join(' OR ') + ')';
    params.push(...opts.titles.map(like));
  }
  // version words the listener insists on (12 inch, instrumental, …): title or file name
  if (Array.isArray(opts.patterns) && opts.patterns.length > 0) {
    sql += ' AND (' + opts.patterns.map(() => String.raw`(f.title LIKE ? ESCAPE '\' OR f.filepath LIKE ? ESCAPE '\')`).join(' OR ') + ')';
    for (const p of opts.patterns) params.push(like(p), like(p));
  }
  if (Number(opts.minSeconds) > 0) { sql += ' AND f.duration >= ?'; params.push(Number(opts.minSeconds)); }
  if (Number(opts.maxSeconds) > 0) { sql += ' AND f.duration <= ?'; params.push(Number(opts.maxSeconds)); }
  // the listener's own marks and history — the same columns the Starred,
  // Unplayed Gems, Recently Added and smart-playlist views use
  if (opts.starred) sql += ' AND um.starred = 1';
  if (opts.played === 'never') sql += ' AND COALESCE(um.pc, 0) = 0';
  if (opts.played === 'played') sql += ' AND um.pc > 0';
  if (Number(opts.minPlays) > 0) { sql += ' AND COALESCE(um.pc, 0) >= ?'; params.push(Number(opts.minPlays)); }
  if (opts.maxPlays != null && Number(opts.maxPlays) >= 0) { sql += ' AND COALESCE(um.pc, 0) <= ?'; params.push(Number(opts.maxPlays)); }
  if (opts.rated === 'rated') sql += ' AND um.rating > 0';
  if (opts.rated === 'unrated') sql += ' AND (um.rating IS NULL OR um.rating = 0)';
  const now = Date.now();
  if (Number(opts.addedWithinDays) > 0) { sql += ' AND f.ts >= ?'; params.push(Math.floor(now / 1000) - Number(opts.addedWithinDays) * 86400); }
  if (Number(opts.playedWithinDays) > 0) { sql += ' AND um.lp >= ?'; params.push(now - Number(opts.playedWithinDays) * 86400000); }
  if (Number(opts.notPlayedWithinDays) > 0) { sql += ' AND (um.lp IS NULL OR um.lp < ?)'; params.push(now - Number(opts.notPlayedWithinDays) * 86400000); }
  if (opts.lossless === true) sql += " AND lower(f.format) IN ('flac','wav','aiff','aif','alac','ape','wv','dsf')";
  if (opts.lossless === false) sql += " AND lower(f.format) NOT IN ('flac','wav','aiff','aif','alac','ape','wv','dsf')";
  if (opts.hiRes) sql += " AND (f.bit_depth >= 24 OR f.sample_rate > 48000 OR lower(COALESCE(f.album_version, '')) LIKE '%hi-res%' OR lower(COALESCE(f.album_version, '')) LIKE '%24bit%')";
  if (Array.isArray(opts.excludePatterns) && opts.excludePatterns.length > 0) {
    sql += ' AND NOT (' + opts.excludePatterns.map(() => String.raw`(f.title LIKE ? ESCAPE '\' OR f.filepath LIKE ? ESCAPE '\')`).join(' OR ') + ')';
    for (const p of opts.excludePatterns) params.push(like(p), like(p));
  }
  // songs of the listener's playlists, by full path
  if (Array.isArray(opts.filepaths) && opts.filepaths.length > 0) {
    sql += " AND (f.vpath || '/' || f.filepath) IN (SELECT value FROM json_each(?))";
    params.push(JSON.stringify(opts.filepaths.slice(0, 5000)));
  }
  sql = _appendMusicalKeyFilter(sql, params, opts);
  // A ranking ("the most played", "recently added") is a fact, not a taste: the
  // same ORDER BY the Most Played / Recently Added views use, no sampling.
  const order = {
    mostPlayed: ['AND um.pc > 0', 'ORDER BY um.pc DESC, um.lp DESC'],
    leastPlayed: ['', 'ORDER BY COALESCE(um.pc, 0) ASC, f.ts ASC'],
    topRated: ['AND um.rating > 0', 'ORDER BY um.rating DESC, COALESCE(um.pc, 0) DESC'],
    recentlyAdded: ['', 'ORDER BY f.ts DESC'],
    recentlyPlayed: ['AND um.lp IS NOT NULL', 'ORDER BY um.lp DESC'],
  }[opts.orderBy];
  sql += order ? ` ${order[0]} ${order[1]} LIMIT ?` : ' ORDER BY RANDOM() LIMIT ?';
  params.push(Math.max(1, Math.min(20000, Number(opts.limit) || 5000)));
  return db.prepare(sql).all(...params).map(mapFileRow);
}

// Albums for the AI DJ's "play one album" path: one row per album (album_id,
// or folder + album title when a file has none), with its size, years and
// whether track numbers exist to play it in order.
const ALBUM_KEY = "COALESCE(f.album_id, f.vpath || '|' || rtrim(f.filepath, replace(f.filepath, '/', '')) || '|' || COALESCE(f.album, ''))";
function albumScopeSql(vpaths, username, opts) {
  const filtered = vpathFilter(vpaths, opts.ignoreVPaths);
  if (filtered.length === 0) return null;
  const vIn = inClause('f.vpath', filtered);
  const ep = excludePrefixClauses(opts.excludeFilepathPrefixes, 'f.vpath', 'f.filepath');
  const ip = includePrefixClauses(opts.includeFilepathPrefixes, 'f.vpath', 'f.filepath');
  const pf = prefixClause(opts.filepathPrefix, 'f.filepath');
  return { sql: `FROM files f LEFT JOIN user_metadata um ON f.hash = um.hash AND um.user = ? WHERE ${vIn.sql}${ep.sql}${ip.sql}${pf.sql}`, params: [username, ...vIn.params, ...ep.params, ...ip.params, ...pf.params] };
}

export function getAlbumCandidates(vpaths, username, opts = {}) {
  const scope = albumScopeSql(vpaths, username, opts);
  if (!scope) return [];
  let sql = `
    SELECT ${ALBUM_KEY} AS key, f.vpath, rtrim(f.filepath, replace(f.filepath, '/', '')) AS dir, f.album,
      MIN(COALESCE(f.album_artist, f.artist)) AS albumArtist, COUNT(DISTINCT COALESCE(f.album_artist, f.artist)) AS artistCount,
      COUNT(*) AS n, MIN(f.year) AS yearMin, MAX(f.year) AS yearMax, GROUP_CONCAT(f.year) AS years, COUNT(f.track) AS withTrack, SUM(COALESCE(f.duration, 0)) AS seconds,
      SUM(CASE WHEN f.genre IN (SELECT value FROM json_each(?)) THEN 1 ELSE 0 END) AS genreHits
    ${scope.sql} AND f.album IS NOT NULL AND f.album != ''`;
  const params = [JSON.stringify(opts.genreRawStrings || []), ...scope.params];
  if (Array.isArray(opts.artists) && opts.artists.length > 0) {
    const ph = opts.artists.map(() => '?').join(',');
    sql += ` AND (f.artist IN (${ph}) OR f.album_artist IN (${ph}))`;
    params.push(...opts.artists, ...opts.artists);
  }
  if (Array.isArray(opts.genreRawStrings) && opts.genreRawStrings.length > 0 && opts.requireGenre) {
    sql += ` AND f.genre IN (${opts.genreRawStrings.map(() => '?').join(',')})`;
    params.push(...opts.genreRawStrings);
  }
  sql += ' GROUP BY key ORDER BY n DESC LIMIT ?';
  params.push(Math.max(1, Math.min(5000, Number(opts.limit) || 2000)));
  return db.prepare(sql).all(...params);
}

// Every artist name once, for alias and acronym matching (FGTH → Frankie Goes To Hollywood).
export function getArtistNames() {
  return db.prepare('SELECT artist_clean AS name, artist_raw_variants AS variants FROM artists_normalized').all()
    .map(r => { try { return { name: r.name, variants: JSON.parse(r.variants || '[]') }; } catch { return { name: r.name, variants: [r.name] }; } });
}

export function getAlbumTracks(vpaths, username, key, opts = {}) {
  const scope = albumScopeSql(vpaths, username, opts);
  if (!scope) return [];
  return db.prepare(`SELECT f.rowid AS id, f.*, um.rating, um.pc ${scope.sql} AND ${ALBUM_KEY} = ? ORDER BY f.disk, f.track, f.filepath`).all(...scope.params, key).map(mapFileRow);
}

// ── Wrapped / Play Events ─────────────────────────────────────────────────

export function insertPlayEvent({ user_id, file_hash, started_at, duration_ms, source, session_id, dj_pick = false }) {
  const result = db.prepare(
    'INSERT INTO play_events (user_id, file_hash, started_at, duration_ms, source, session_id, dj_pick) VALUES (?,?,?,?,?,?,?)'
  ).run(user_id, file_hash, started_at, duration_ms ?? null, source ?? null, session_id ?? null, dj_pick ? 1 : 0);
  return Number(result.lastInsertRowid);
}

// Finished Auto-DJ picks since sinceMs, with the tags the skip learning groups by.
export function getAutoDjPickEvents(userId, sinceMs) {
  return db.prepare(`
    SELECT pe.file_hash AS hash, pe.started_at, pe.played_ms, pe.duration_ms, pe.skipped, pe.completed,
           f.title, f.artist, f.album_artist, f.genre
    FROM play_events pe
    LEFT JOIN files f ON f.rowid = (SELECT rowid FROM files WHERE hash = pe.file_hash LIMIT 1)
    WHERE pe.user_id = ? AND pe.dj_pick = 1 AND pe.started_at >= ? AND pe.ended_at IS NOT NULL
  `).all(userId, sinceMs);
}

export function getAutoDjForgets(userId) {
  return db.prepare('SELECT kind, key, forgot_at FROM autodj_forget WHERE user_id = ?').all(userId);
}

export function setAutoDjForget(userId, kind, key, at) {
  db.prepare('INSERT INTO autodj_forget (user_id, kind, key, forgot_at) VALUES (?,?,?,?) ON CONFLICT(user_id, kind, key) DO UPDATE SET forgot_at = excluded.forgot_at')
    .run(userId, kind, key, at);
}

export function clearAutoDjForgets(userId) {
  db.prepare('DELETE FROM autodj_forget WHERE user_id = ?').run(userId);
}

export function recordPlaybackStart({ user_id, file_hash, started_at, duration_ms, source, session_id }) {
  if (!user_id || !file_hash) return null;
  const now = Number(started_at ?? Date.now());
  const recent = findRecentPlayEvent(user_id, file_hash, 10 * 60 * 1000);
  if (recent && !recent.completed) return Number(recent.id);

  const eventId = insertPlayEvent({
    user_id,
    file_hash,
    started_at: now,
    duration_ms: duration_ms ?? null,
    source: source ?? null,
    session_id: session_id ?? null,
  });

  if (session_id) {
    upsertListeningSession({
      session_id,
      user_id,
      started_at: now,
    });
  }

  return eventId;
}

// Deduplication for page-reload resume: find the most recent play event for
// this user+hash within windowMs. Returns { id, completed } or null.
// Caller decides: if completed=0 → it's an interrupted (reload) play, reuse it.
//                 if completed=1 → user genuinely replayed after finishing, allow new row.
export function findRecentPlayEvent(userId, fileHash, windowMs) {
  const row = db.prepare(
    'SELECT id, completed FROM play_events WHERE user_id=? AND file_hash=? AND started_at >= ? ORDER BY started_at DESC LIMIT 1'
  ).get(userId, fileHash, Date.now() - windowMs);
  return row ? { id: Number(row.id), completed: row.completed === 1 } : null;
}

export function getPlayEventById(id, userId) {
  return db.prepare('SELECT id, user_id, duration_ms FROM play_events WHERE id=? AND user_id=?').get(id, userId) ?? null;
}

export function hasPlayEventBefore(userId, fileHash, beforeMs) {
  const row = db.prepare('SELECT 1 AS found FROM play_events WHERE user_id=? AND file_hash=? AND started_at < ? LIMIT 1').get(userId, fileHash, beforeMs);
  return !!row;
}

export function updatePlayEvent(id, userId, { ended_at, played_ms, completed, skipped }) {
  db.prepare(
    'UPDATE play_events SET ended_at=?, played_ms=?, completed=?, skipped=? WHERE id=? AND user_id=?'
  ).run(ended_at ?? Date.now(), played_ms ?? null, completed ? 1 : 0, skipped ? 1 : 0, id, userId);
}

export function incrementPauseCount(id, userId) {
  db.prepare('UPDATE play_events SET pause_count = pause_count + 1 WHERE id = ? AND user_id = ?').run(id, userId);
}

export function upsertListeningSession({ session_id, user_id, started_at }) {
  db.prepare(
    `INSERT INTO listening_sessions (session_id, user_id, started_at, total_tracks)
     VALUES (?,?,?,1)
     ON CONFLICT(session_id) DO UPDATE SET total_tracks = total_tracks + 1`
  ).run(session_id, user_id, started_at);
}

export function updateListeningSession(sessionId, userId, { ended_at }) {
  db.prepare(
    'UPDATE listening_sessions SET ended_at=? WHERE session_id=? AND user_id=?'
  ).run(ended_at ?? Date.now(), sessionId, userId);
}

export function getHistoryEvents(userId, fromMs, toMs = null) {
  if (toMs != null) {
    return db.prepare(`
    SELECT
      pe.id, pe.started_at, pe.played_ms, pe.skipped, pe.completed,
      f.title, f.artist, f.album, f.aaFile, f.filepath, f.vpath
    FROM play_events pe
    LEFT JOIN (SELECT hash, title, artist, album, aaFile, filepath, vpath FROM files GROUP BY hash) f
      ON f.hash = pe.file_hash
    WHERE pe.user_id = ? AND pe.started_at >= ? AND pe.started_at < ?
    ORDER BY pe.started_at DESC
  `).all(userId, fromMs, toMs);
  }
  return db.prepare(`
    SELECT
      pe.id, pe.started_at, pe.played_ms, pe.skipped, pe.completed,
      f.title, f.artist, f.album, f.aaFile, f.filepath, f.vpath
    FROM play_events pe
    LEFT JOIN (SELECT hash, title, artist, album, aaFile, filepath, vpath FROM files GROUP BY hash) f
      ON f.hash = pe.file_hash
    WHERE pe.user_id = ? AND pe.started_at >= ?
    ORDER BY pe.started_at DESC
  `).all(userId, fromMs);
}

export function getWrappedPeriods(userId) {
  // Returns distinct year-month buckets that have play_events for this user
  // (most recent first, max 36 months back)
  return db.prepare(`
    SELECT
      strftime('%Y', datetime(started_at/1000,'unixepoch','localtime')) AS year,
      strftime('%m', datetime(started_at/1000,'unixepoch','localtime')) AS month,
      COUNT(*) AS play_count
    FROM play_events
    WHERE user_id = ?
    GROUP BY year, month
    ORDER BY year DESC, month DESC
    LIMIT 36
  `).all(userId);
}

export function getWrappedDataInRange(userId, fromMs, toMs) {
  // Returns all play_events in range joined to file metadata
  // Used by wrapped-stats.mjs for aggregation
  return db.prepare(`
    SELECT
      pe.id, pe.file_hash, pe.started_at, pe.ended_at,
      pe.duration_ms, pe.played_ms, pe.completed, pe.skipped,
      pe.source, pe.session_id, pe.pause_count,
      f.title, f.artist, f.album, f.year, f.genre,
      f.aaFile, f.artist_id, f.album_id, f.filepath
    FROM play_events pe
    LEFT JOIN (SELECT hash, title, artist, album, year, genre, aaFile, artist_id, album_id, filepath FROM files GROUP BY hash) f ON f.hash = pe.file_hash
    WHERE pe.user_id = ? AND pe.started_at >= ? AND pe.started_at < ?
    ORDER BY pe.started_at ASC
  `).all(userId, fromMs, toMs);
}

export function getWrappedSessionsInRange(userId, fromMs, toMs) {
  return db.prepare(`
    SELECT session_id, started_at, ended_at, total_tracks
    FROM listening_sessions
    WHERE user_id = ? AND started_at >= ? AND started_at < ?
    ORDER BY started_at ASC
  `).all(userId, fromMs, toMs);
}

export function getTotalFileCount(vpaths) {
  if (!vpaths || vpaths.length === 0) return 0;
  const placeholders = vpaths.map(() => '?').join(',');
  return db.prepare(`SELECT COUNT(*) AS cnt FROM files WHERE vpath IN (${placeholders})`).get(...vpaths).cnt;
}

export function getWrappedAdminStats() {
  const total = db.prepare('SELECT COUNT(*) AS cnt FROM play_events').get().cnt;
  const totalRadio = db.prepare('SELECT COUNT(*) AS cnt FROM radio_play_events').get().cnt;
  const totalPodcast = db.prepare('SELECT COUNT(*) AS cnt FROM podcast_play_events').get().cnt;
  // Storage estimate via dbstat virtual table (available in SQLite 3.31+)
  let storageBytes = 0;
  try {
    const row = db.prepare("SELECT SUM(payload) AS sz FROM dbstat WHERE name IN ('play_events','listening_sessions','radio_play_events','podcast_play_events')").get();
    storageBytes = row?.sz ?? 0;
  } catch (e) { console.debug('[velvet]', e?.message ?? e); }
  const perUser = db.prepare(`
    SELECT
      COALESCE(pe.user_id, re.user_id, pod.user_id) AS user_id,
      COALESCE(pe.event_count, 0)         AS event_count,
      COALESCE(pe.total_played_ms, 0)     AS total_played_ms,
      COALESCE(re.radio_sessions, 0)      AS radio_sessions,
      COALESCE(re.total_radio_ms, 0)      AS total_radio_ms,
      COALESCE(pod.podcast_episodes, 0)   AS podcast_episodes,
      COALESCE(pod.total_podcast_ms, 0)   AS total_podcast_ms
    FROM
      (SELECT user_id, COUNT(*) AS event_count, SUM(COALESCE(played_ms,0)) AS total_played_ms
       FROM play_events GROUP BY user_id) pe
    FULL OUTER JOIN
      (SELECT user_id, COUNT(*) AS radio_sessions, SUM(COALESCE(listened_ms,0)) AS total_radio_ms
       FROM radio_play_events GROUP BY user_id) re ON pe.user_id = re.user_id
    FULL OUTER JOIN
      (SELECT user_id, COUNT(*) AS podcast_episodes, SUM(COALESCE(played_ms,0)) AS total_podcast_ms
       FROM podcast_play_events GROUP BY user_id) pod ON COALESCE(pe.user_id, re.user_id) = pod.user_id
    ORDER BY event_count DESC
  `).all();
  return { total_events: total, total_radio: totalRadio, total_podcast: totalPodcast, storage_bytes: storageBytes, per_user: perUser };
}

export function purgePlayEvents(userId, fromMs, toMs) {
  // Delete events for a specific user within the [fromMs, toMs] time window (inclusive)
  const evRes = db.prepare('DELETE FROM play_events WHERE user_id = ? AND started_at >= ? AND started_at <= ?').run(userId, fromMs, toMs);
  // Prune sessions that have no remaining events
  db.prepare(`
    DELETE FROM listening_sessions
    WHERE user_id = ? AND session_id NOT IN (
      SELECT DISTINCT session_id FROM play_events WHERE session_id IS NOT NULL
    )
  `).run(userId);
  // Also purge radio and podcast events for the same user/period
  db.prepare('DELETE FROM radio_play_events WHERE user_id = ? AND started_at >= ? AND started_at <= ?').run(userId, fromMs, toMs);
  db.prepare('DELETE FROM podcast_play_events WHERE user_id = ? AND started_at >= ? AND started_at <= ?').run(userId, fromMs, toMs);
  return evRes.changes;
}

function _deriveArtist(filepath) {
  const parts = filepath.split('/');
  const folder = parts.length >= 2 ? parts[parts.length - 2] : null;
  if (!folder) return null;
  const m = folder.match(/^(.+?)\s+[-\u2013]\s+/);
  return m ? m[1].trim() : null;
}
function _deriveAlbum(filepath) {
  const parts = filepath.split('/');
  const folder = parts.length >= 2 ? parts[parts.length - 2] : null;
  if (!folder) return folder;
  return folder.replace(/\s*[-\u2013]\s*(SP\d[\d-]*|[A-Z]{2,}-\d[\w-]*|-cd-|-\d+)[^/]*$/i, '').trim();
}
function _deriveTitle(filepath) {
  const base = filepath.split('/').pop().replace(/\.[^.]+$/, '');
  return base.replace(/^[\d\s._-]+/, '').trim() || base;
}

/**
 * Preview folder-name metadata derivation without writing anything.
 * Returns { total, canDerive, skipped, examples[] } where examples
 * are up to 8 files that would actually be updated.
 */
export function previewFolderMetadata() {

  const rows = db.prepare(
    "SELECT rowid, filepath, artist, album, title FROM files WHERE (artist IS NULL OR artist = '') AND filepath IS NOT NULL"
  ).all();

  const total = rows.length;
  let canDerive = 0;
  const examples = [];
  for (const row of rows) {
    const artist = _deriveArtist(row.filepath);
    if (!artist) continue;
    canDerive++;
    if (examples.length < 8) {
      examples.push({
        filepath:      row.filepath,
        artist,
        album:  row.album  || _deriveAlbum(row.filepath),
        title:  row.title  || _deriveTitle(row.filepath),
      });
    }
  }
  return { total, canDerive, skipped: total - canDerive, examples };
}

/**
 * Backfill artist / album / title for files whose tags are null.
 * Derives values from the folder name pattern "Artist - Release info".
 * Returns the number of rows updated.
 */
export function backfillFolderMetadata() {
  const rows = db.prepare(
    "SELECT rowid, vpath, filepath, artist, album, album_artist, album_version, title FROM files WHERE (artist IS NULL OR artist = '') AND filepath IS NOT NULL"
  ).all();

  const upd = db.prepare(
    'UPDATE files SET artist=?, album=?, title=?, artist_id=?, album_id=? WHERE rowid=?'
  );

  let updated = 0;
  db.exec('BEGIN');
  try {
    for (const row of rows) {
      const artist = _deriveArtist(row.filepath);
      if (!artist) continue;
      const album  = row.album  || _deriveAlbum(row.filepath);
      const title  = row.title  || _deriveTitle(row.filepath);
      _s.ftsDel.run(row.rowid, row.title ?? null, row.artist ?? null, row.album_artist ?? null, row.album ?? null, row.album_version ?? null, row.filepath);
      upd.run(artist, album, title, _makeArtistId(artist), _albumIdFor(row.vpath, row.filepath, artist, album), row.rowid);
      _s.ftsInsert.run(row.rowid, title ?? null, artist, row.album_artist ?? null, album ?? null, row.album_version ?? null, row.filepath);
      updated++;
    }
    db.exec('COMMIT');
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
  return updated;
}

// ── Radio Play Events ─────────────────────────────────────────────────────────

export function insertRadioPlayEvent({ user_id, station_id, station_name, started_at, session_id }) {
  const result = db.prepare(
    'INSERT INTO radio_play_events (user_id, station_id, station_name, started_at, session_id) VALUES (?,?,?,?,?)'
  ).run(user_id, station_id ?? null, station_name, started_at, session_id ?? null);
  return Number(result.lastInsertRowid);
}

export function updateRadioPlayEvent(id, userId, { ended_at, listened_ms }) {
  db.prepare(
    'UPDATE radio_play_events SET ended_at=?, listened_ms=? WHERE id=? AND user_id=?'
  ).run(ended_at ?? Date.now(), listened_ms ?? 0, id, userId);
}

export function getRadioStatsInRange(userId, fromMs, toMs) {
  return db.prepare(`
    SELECT station_name, station_id,
           COUNT(*) AS sessions,
           SUM(listened_ms) AS total_ms
    FROM radio_play_events
    WHERE user_id = ? AND started_at >= ? AND started_at < ?
    GROUP BY station_name
    ORDER BY total_ms DESC
  `).all(userId, fromMs, toMs);
}

// ── Podcast Play Events ───────────────────────────────────────────────────────

export function insertPodcastPlayEvent({ user_id, episode_id, feed_id, started_at, session_id }) {
  const result = db.prepare(
    'INSERT INTO podcast_play_events (user_id, episode_id, feed_id, started_at, session_id) VALUES (?,?,?,?,?)'
  ).run(user_id, episode_id, feed_id, started_at, session_id ?? null);
  return Number(result.lastInsertRowid);
}

export function updatePodcastPlayEvent(id, userId, { ended_at, played_ms, completed }) {
  db.prepare(
    'UPDATE podcast_play_events SET ended_at=?, played_ms=?, completed=? WHERE id=? AND user_id=?'
  ).run(ended_at ?? Date.now(), played_ms ?? 0, completed ? 1 : 0, id, userId);
}

export function getPodcastStatsInRange(userId, fromMs, toMs) {
  return db.prepare(`
    SELECT ppe.feed_id,
           pf.title AS feed_title,
           pf.img   AS feed_img,
           COUNT(*) AS episodes_played,
           SUM(ppe.played_ms) AS total_ms,
           SUM(ppe.completed) AS completed_count
    FROM podcast_play_events ppe
    LEFT JOIN podcast_feeds pf ON pf.id = ppe.feed_id AND pf.user = ppe.user_id
    WHERE ppe.user_id = ? AND ppe.started_at >= ? AND ppe.started_at < ?
    GROUP BY ppe.feed_id
    ORDER BY total_ms DESC
  `).all(userId, fromMs, toMs);
}

// ── AcoustID Fingerprinting ───────────────────────────────────────────────────

// ── ReplayGain worker DB helpers ──────────────────────────────────────────────

/**
 * Return a snapshot of ReplayGain measurement progress.
 * Called by the status endpoint and by the auto-start check.
 */
export function getRgStatus() {
  return db.prepare(`
    SELECT
      COUNT(*)                                                                                              AS total,
      COUNT(CASE WHEN rg_measured_ts > 0 THEN 1 END)                                                      AS measured,
      COUNT(CASE WHEN rg_measured_ts IS NULL THEN 1 END)                                                   AS queued,
      COUNT(CASE WHEN rg_measured_ts = -1 THEN 1 END)                                                     AS failed,
      COUNT(CASE WHEN rg_measured_ts = -2 THEN 1 END)                                                     AS shelved,
      COUNT(CASE WHEN replaygainTrackDb IS NOT NULL THEN 1 END)                                            AS has_tags,
      COUNT(CASE WHEN rg_measurement_tool = 'rsgain'  AND rg_measured_ts > 0 THEN 1 END)                  AS measured_rsgain,
      COUNT(CASE WHEN rg_measurement_tool = 'ffmpeg'  AND rg_measured_ts > 0 THEN 1 END)                  AS measured_ffmpeg
    FROM files WHERE format IS NOT NULL
  `).get();
}

/**
 * Returns all failed rows (rg_measured_ts = -1) with enough info for the API
 * to do a file-system existence check before resetting or purging.
 */
export function getRgFailedRows() {
  return db.prepare(`
    SELECT rowid AS id, filepath, vpath, rg_measurement_tool AS reason
    FROM files
    WHERE rg_measured_ts = -1
  `).all();
}

/**
 * Returns all failed rows with detail (duration, bitrate, error message) for
 * the admin UI failed-files modal.  Ordered by duration DESC so large files
 * appear first.
 */
export function getRgFailedDetail() {
  return db.prepare(`
    SELECT rowid AS id, filepath, vpath, rg_measurement_tool AS reason,
           rg_measurement_error AS error, duration, bitrate
    FROM files
    WHERE rg_measured_ts = -1
    ORDER BY duration DESC NULLS LAST
  `).all();
}

/**
 * Shelve rows (rg_measured_ts = -2): they stay in the library but are
 * permanently excluded from RG analysis until explicitly unshelved.
 * Only transitions from -1 (failed) → -2.
 */
export function shelveRgRows(ids) {
  if (!ids.length) return 0;
  const stmt = db.prepare(`
    UPDATE files SET rg_measured_ts = -2
    WHERE rowid = ? AND rg_measured_ts = -1
  `);
  db.exec('BEGIN');
  try {
    let count = 0;
    for (const id of ids) { const r = stmt.run(id); count += r.changes; }
    db.exec('COMMIT');
    return count;
  } catch (e) { db.exec('ROLLBACK'); throw e; }
}

/**
 * Reset specific rows (by rowid) from failed to queued (NULL) so they are
 * retried.  Returns the number reset.
 */
export function resetRgFailedByIds(ids) {
  if (!ids.length) return 0;
  const stmt = db.prepare(`
    UPDATE files SET rg_measured_ts = NULL, rg_measurement_tool = NULL
    WHERE rowid = ? AND rg_measured_ts = -1
  `);
  db.exec('BEGIN');
  try {
    for (const id of ids) stmt.run(id);
    db.exec('COMMIT');
  } catch (e) { db.exec('ROLLBACK'); throw e; }
  return ids.length;
}

/**
 * Reset ALL measurement data so the entire library is re-measured from scratch.
 * Before clearing, snapshots all currently-measured rows into `rg_backup` so
 * the operation can be undone via undoRgAll().
 * Should only be called when the worker is stopped.
 * Returns { reset, backedUp }.
 */
export function resetRgAll() {
  db.exec('BEGIN');
  try {
    db.prepare(`DELETE FROM rg_backup`).run();
    const bkp = db.prepare(`
      INSERT INTO rg_backup
        (file_rowid, rg_measured_ts, rg_measurement_tool,
         rg_integrated_lufs, rg_true_peak_dbfs, rg_track_gain_db, rg_lra,
         rg_album_gain_db, rg_album_peak_dbfs, reset_ts)
      SELECT rowid, rg_measured_ts, rg_measurement_tool,
         rg_integrated_lufs, rg_true_peak_dbfs, rg_track_gain_db, rg_lra,
         rg_album_gain_db, rg_album_peak_dbfs, unixepoch()
      FROM files
      WHERE format IS NOT NULL AND rg_measured_ts IS NOT NULL AND rg_measured_ts != -2
    `).run();
    const clr = db.prepare(`
      UPDATE files SET
        rg_measured_ts      = NULL,
        rg_measurement_tool = NULL,
        rg_integrated_lufs  = NULL,
        rg_true_peak_dbfs   = NULL,
        rg_track_gain_db    = NULL,
        rg_lra              = NULL,
        rg_album_gain_db    = NULL,
        rg_album_peak_dbfs  = NULL
      WHERE format IS NOT NULL AND rg_measured_ts != -2
    `).run();
    db.exec('COMMIT');
    return { reset: clr.changes, backedUp: bkp.changes };
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
}

/**
 * Restore measurements from the backup saved by the last resetRgAll() call.
 * Clears the backup table afterwards (one-shot undo).
 * Returns the number of rows restored.
 */
export function undoRgAll() {
  db.exec('BEGIN');
  try {
    const info = db.prepare(`
      UPDATE files
      SET
        rg_measured_ts      = b.rg_measured_ts,
        rg_measurement_tool = b.rg_measurement_tool,
        rg_integrated_lufs  = b.rg_integrated_lufs,
        rg_true_peak_dbfs   = b.rg_true_peak_dbfs,
        rg_track_gain_db    = b.rg_track_gain_db,
        rg_lra              = b.rg_lra,
        rg_album_gain_db    = b.rg_album_gain_db,
        rg_album_peak_dbfs  = b.rg_album_peak_dbfs
      FROM rg_backup AS b
      WHERE files.rowid = b.file_rowid
    `).run();
    db.prepare(`DELETE FROM rg_backup`).run();
    db.exec('COMMIT');
    return info.changes;
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
}

/**
 * Returns { count, resetAt } from rg_backup, or { count: 0, resetAt: null }
 * when no backup exists.  Used by the status endpoint to advertise undo availability.
 */
export function getRgUndoInfo() {
  const row = db.prepare(`SELECT COUNT(*) AS count, MIN(reset_ts) AS reset_ts FROM rg_backup`).get();
  return { count: row.count || 0, resetAt: row.reset_ts || null };
}

/**
 * Discard the undo backup (called when the measurement worker starts a new pass,
 * committing the user to re-measurement).
 */
export function clearRgBackup() {
  db.prepare(`DELETE FROM rg_backup`).run();
}

/** Reset all 'error' rows back to NULL so they are retried immediately on the next worker pass. */
export function resetAcoustidErrors() {
  const info = db.prepare(`UPDATE files SET acoustid_status = NULL, acoustid_ts = NULL WHERE acoustid_status = 'error'`).run();
  return info.changes;
}

/** Reset all 'not_found' rows back to NULL so they are retried. */
export function resetNotFoundForAcoustid() {
  const info = db.prepare(
    `UPDATE files SET acoustid_status = NULL, acoustid_ts = NULL WHERE acoustid_status = 'not_found'`
  ).run();
  return info.changes;
}

/** Re-queue specific files for AcoustID fingerprinting.
 *  Clears not_found/error status so they are retried even if previously failed. */
export function resetFilesForAcoustid(files) {
  const stmt = db.prepare(
    `UPDATE files SET acoustid_status = NULL, acoustid_ts = NULL
     WHERE filepath = ? AND vpath = ? AND format IS NOT NULL`
  );
  let count = 0;
  db.exec('BEGIN');
  try {
    for (const f of files) {
      const r = stmt.run(f.filepath, f.vpath);
      count += r.changes;
    }
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
  return count;
}

/** Return aggregate fingerprinting statistics for the admin UI. */
export function getAcoustidStats() {
  return db.prepare(`
    SELECT
      COUNT(*) AS total,
      COUNT(CASE WHEN acoustid_status = 'found'     THEN 1 END) AS found,
      COUNT(CASE WHEN acoustid_status = 'not_found' THEN 1 END) AS not_found,
      COUNT(CASE WHEN acoustid_status = 'error'     THEN 1 END) AS errors,
      COUNT(CASE WHEN acoustid_status = 'pending'   THEN 1 END) AS pending,
      COUNT(CASE WHEN acoustid_status IS NULL        THEN 1 END) AS queued
    FROM files
    WHERE format IS NOT NULL
  `).get();
}

// ── Tag Workshop — MB Enrichment ──────────────────────────────────────────────

/** Aggregate MB enrichment statistics for the admin UI. */
function getMbEnrichStats() {
  return db.prepare(`
    SELECT
      COUNT(CASE WHEN mbid IS NOT NULL AND (acoustid_status = 'found' OR mb_text_search_status = 'found') THEN 1 END) AS total,
      COUNT(CASE WHEN mb_enrichment_status = 'done'    THEN 1 END) AS done,
      COUNT(CASE WHEN mb_enrichment_status = 'error'   THEN 1 END) AS errors,
      COUNT(CASE WHEN mb_enrichment_status = 'no_data' THEN 1 END) AS no_data,
      COUNT(CASE WHEN mb_enrichment_status IS NULL AND mbid IS NOT NULL AND (acoustid_status = 'found' OR mb_text_search_status = 'found') THEN 1 END) AS queued,
      COUNT(CASE WHEN acoustid_status IS NOT NULL THEN 1 END) AS acoustid_attempted,
      COUNT(CASE WHEN acoustid_status = 'found' THEN 1 END) AS acoustid_found
    FROM files
  `).get();
}

/** Files that failed MB enrichment — filepath + mbid + error reason for diagnosis. */
export function getMbEnrichErrors(limit = 200) {
  return db.prepare(`
    SELECT filepath, vpath, mbid, mb_enriched_ts, mb_enrichment_error
    FROM files
    WHERE mb_enrichment_status = 'error' AND mbid IS NOT NULL
    ORDER BY mb_enriched_ts DESC
    LIMIT ?
  `).all(limit);
}

/** Reset all error rows back to NULL so they are retried on next worker run. */
export function retryMbEnrichErrors() {
  const r = db.prepare(`
    UPDATE files SET mb_enrichment_status = NULL, mb_enrichment_error = NULL
    WHERE mb_enrichment_status = 'error'
  `).run();
  return { reset: r.changes };
}

/** Aggregate stats for the MB text-search fallback worker. */
function getMbTextSearchStats() {
  return db.prepare(`
    SELECT
      COUNT(CASE WHEN acoustid_status = 'not_found'
                   AND title IS NOT NULL AND LENGTH(TRIM(title)) > 2
                   AND artist IS NOT NULL AND LENGTH(TRIM(artist)) > 2
                   AND mb_text_search_status IS NULL THEN 1 END) AS queued,
      COUNT(CASE WHEN mb_text_search_status = 'found'           THEN 1 END) AS found,
      COUNT(CASE WHEN mb_text_search_status = 'not_found'       THEN 1 END) AS not_found,
      COUNT(CASE WHEN mb_text_search_status LIKE 'skipped%'     THEN 1 END) AS skipped,
      COUNT(CASE WHEN mb_text_search_status = 'error'           THEN 1 END) AS errors
    FROM files
  `).get();
}

/** Reset all not_found text-search rows to NULL so they are retried. */
export function resetMbTextSearchNotFound() {
  const r = db.prepare(`
    UPDATE files SET mb_text_search_status = NULL, mb_text_search_ts = NULL
    WHERE mb_text_search_status = 'not_found'
  `).run();
  return { reset: r.changes };
}

/** Files that failed the text-search worker — for display in the admin error list. */
export function getMbTextSearchErrors(limit = 200) {
  return db.prepare(`
    SELECT filepath, vpath, mb_text_search_ts, mb_text_search_error
    FROM files
    WHERE mb_text_search_status = 'error'
    ORDER BY mb_text_search_ts DESC
    LIMIT ?
  `).all(limit);
}

/** Reset all text-search error rows to NULL so they are retried. */
export function retryMbTextSearchErrors() {
  const r = db.prepare(`
    UPDATE files SET mb_text_search_status = NULL, mb_text_search_ts = NULL, mb_text_search_error = NULL
    WHERE mb_text_search_status = 'error'
  `).run();
  return { reset: r.changes };
}

/**
 * Return files in a specific folder (direct children only) with current + MB enrichment data.
 * @param {string} vpathName - the root vpath name (e.g. 'Music')
 * @param {string} filepathPrefix - relative path within vpath (e.g. 'Albums/ABBA/Gold'), no leading slash
 */
export function getTagWorkshopFolderFiles(vpathName, filepathPrefix) {
  if (filepathPrefix) {
    const p = filepathPrefix.endsWith('/') ? filepathPrefix : filepathPrefix + '/';
    return db.prepare(`
      SELECT filepath, vpath, title, artist, album, year, track, disk, genre, format,
             mb_title, mb_artist, mb_album, mb_year, mb_track, mb_release_id, tag_status, aaFile,
             acoustid_status, mb_enrichment_status
      FROM files
      WHERE vpath = ? AND filepath LIKE ? AND filepath NOT LIKE ?
      ORDER BY COALESCE(mb_track, track, 0), COALESCE(title, filepath) COLLATE NOCASE
    `).all(vpathName, p + '%', p + '%/%');
  }
  return db.prepare(`
    SELECT filepath, vpath, title, artist, album, year, track, disk, genre, format,
           mb_title, mb_artist, mb_album, mb_year, mb_track, mb_release_id, tag_status, aaFile,
           acoustid_status, mb_enrichment_status
    FROM files
    WHERE vpath = ? AND filepath NOT LIKE '%/%'
    ORDER BY COALESCE(track, 0), COALESCE(title, filepath) COLLATE NOCASE
  `).all(vpathName);
}

/** Reset enrichment status for specific files so the worker picks them up again.
 *  Only affects files with acoustid_status='found'. Returns count reset. */
export function resetFilesForEnrichment(files) {
  const stmt = db.prepare(
    `UPDATE files SET mb_enrichment_status = NULL
     WHERE filepath = ? AND vpath = ? AND acoustid_status = 'found'`
  );
  let count = 0;
  db.exec('BEGIN');
  try {
    for (const f of files) {
      const r = stmt.run(f.filepath, f.vpath);
      count += r.changes;
    }
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
  return count;
}

/** Combined status for the Tag Workshop dashboard. */
export function getTagWorkshopStatus() {
  const mb         = getMbEnrichStats();
  const textSearch = getMbTextSearchStats();
  const tags = db.prepare(`
    SELECT
      COUNT(CASE WHEN tag_status = 'needs_review' THEN 1 END) AS needs_review,
      COUNT(CASE WHEN tag_status = 'confirmed'    THEN 1 END) AS confirmed,
      COUNT(CASE WHEN tag_status = 'accepted'     THEN 1 END) AS accepted,
      COUNT(CASE WHEN tag_status = 'skipped'      THEN 1 END) AS skipped
    FROM files
    WHERE mb_enrichment_status = 'done'
  `).get();
  const coverage = db.prepare(`
    SELECT
      COUNT(*) AS library_total,
      COUNT(CASE WHEN acoustid_status = 'not_found' THEN 1 END) AS ac_not_found
    FROM files
  `).get();
  return { mb, textSearch, tags, coverage };
}

const _TWS_PAGE_SIZE = 40;

/** Paginated album cards grouped by mb_release_id. */
export function getTagWorkshopAlbums(filter = 'all', sort = 'broken', page = 1, search = '') {
  const offset = (Math.max(1, Number(page) || 1) - 1) * _TWS_PAGE_SIZE;

  const searchSql = search.trim()
    ? `AND (mb_album LIKE '%' || ? || '%' OR mb_artist LIKE '%' || ? || '%')`
    : '';
  const searchParams = search.trim() ? [search.trim(), search.trim()] : [];

  // Filter is a HAVING condition on aggregated values so track_count always
  // reflects the full album (not just the filtered subset of tracks).
  let havingSql;
  switch (filter) {
    case 'missing': havingSql = `HAVING SUM(CASE WHEN title IS NULL OR title = '' OR artist IS NULL OR artist = '' OR album IS NULL OR album = '' THEN 1 ELSE 0 END) > 0`; break;
    case 'year':    havingSql = `HAVING SUM(CASE WHEN mb_year IS NOT NULL AND (year IS NULL OR ABS(year - mb_year) > 1) THEN 1 ELSE 0 END) > 0`; break;
    case 'artist':  havingSql = `HAVING SUM(CASE WHEN mb_artist IS NOT NULL AND lower(REPLACE(COALESCE(artist,''),' ','')) != lower(REPLACE(mb_artist,' ','')) THEN 1 ELSE 0 END) > 0`; break;
    case 'junk':    havingSql = `HAVING SUM(CASE WHEN artist IS NOT NULL AND artist != '' AND NOT artist GLOB '*[^0-9]*' THEN 1 ELSE 0 END) > 0`; break;
    default:        havingSql = '';
  }

  let orderSql;
  switch (sort) {
    case 'tracks': orderSql = `track_count DESC, COALESCE(mb_artist,'') COLLATE NOCASE, COALESCE(mb_album,'') COLLATE NOCASE`; break;
    case 'alpha':  orderSql = `COALESCE(mb_artist,'') COLLATE NOCASE, COALESCE(mb_album,'') COLLATE NOCASE`; break;
    default:       orderSql = `tracks_needing_fix DESC, COALESCE(mb_artist,'') COLLATE NOCASE, COALESCE(mb_album,'') COLLATE NOCASE`;
  }

  const albums = db.prepare(`
    SELECT
      mb_release_id,
      COALESCE(mb_album_dir, '') AS mb_album_dir,
      mb_album,
      mb_artist,
      mb_year,
      COUNT(*) AS track_count,
      COUNT(CASE WHEN
        (mb_title IS NOT NULL AND lower(REPLACE(COALESCE(title,''),' ','')) != lower(REPLACE(mb_title,' ','')))
        OR (mb_artist IS NOT NULL AND lower(REPLACE(COALESCE(artist,''),' ','')) != lower(REPLACE(mb_artist,' ','')))
        OR (mb_album IS NOT NULL AND lower(REPLACE(COALESCE(album,''),' ','')) != lower(REPLACE(mb_album,' ','')))
        OR (mb_year IS NOT NULL AND ABS(COALESCE(year,0) - mb_year) > 1)
        THEN 1 END) AS tracks_needing_fix,
      MAX(aaFile) AS album_art,
      SUM(CASE WHEN mb_text_search_score IS NOT NULL AND acoustid_id IS NULL THEN 1 ELSE 0 END) AS has_text_search
    FROM files
    WHERE tag_status = 'needs_review' AND mb_release_id IS NOT NULL ${searchSql}
    GROUP BY mb_release_id, COALESCE(mb_album_dir, '')
    ${havingSql}
    ORDER BY ${orderSql}
    LIMIT ? OFFSET ?
  `).all(...searchParams, _TWS_PAGE_SIZE, offset);

  const countRow = db.prepare(
    `SELECT COUNT(*) AS cnt FROM (
       SELECT mb_release_id, COALESCE(mb_album_dir,'') FROM files
       WHERE tag_status = 'needs_review' AND mb_release_id IS NOT NULL ${searchSql}
       GROUP BY mb_release_id, COALESCE(mb_album_dir, '')
       ${havingSql}
     )`
  ).get(...searchParams);

  return { albums, total: countRow.cnt, page: Number(page), pageSize: _TWS_PAGE_SIZE };
}

/** All tracks for one release card (side-by-side file vs MB comparison). */
export function getTagWorkshopAlbumTracks(mb_release_id, album_dir = null) {
  const dirFilter = album_dir == null ? '' : `AND COALESCE(mb_album_dir, '') = ?`;
  const params    = album_dir == null ? [mb_release_id] : [mb_release_id, album_dir];
  return db.prepare(`
    SELECT filepath, vpath, title, artist, album, year, track, format,
           mb_title, mb_artist, mb_album, mb_year, mb_track,
           mb_release_id, tag_status, aaFile,
           acoustid_id, acoustid_score, mb_text_search_score
    FROM files
    WHERE mb_release_id = ? ${dirFilter}
    ORDER BY COALESCE(mb_track, track, 0), filepath COLLATE NOCASE
  `).all(...params);
}

/** Single-track lookup by filepath + vpath for per-track accept operations. */
export function getTrackForAccept(filepath, vpath) {
  return db.prepare(`
    SELECT filepath, vpath, mb_title, mb_artist, mb_album, mb_year, mb_track, title, artist, album, year, track, format
    FROM files
    WHERE filepath = ? AND vpath = ? AND tag_status IN ('needs_review', 'confirmed', 'skipped')
  `).get(filepath, vpath);
}

/** Mark a single track's tag_status as accepted after a successful disk write. */
export function markTrackAccepted(filepath, vpath) {
  db.prepare(`UPDATE files SET tag_status = 'accepted' WHERE filepath = ? AND vpath = ?`).run(filepath, vpath);
}

/** Mark all tracks in a release as skipped. */
export function skipAlbumTags(mb_release_id, album_dir = null) {
  const dirFilter = album_dir == null ? '' : `AND COALESCE(mb_album_dir, '') = ?`;
  const params    = album_dir == null ? [mb_release_id] : [mb_release_id, album_dir];
  db.prepare(`
    UPDATE files SET tag_status = 'skipped'
    WHERE mb_release_id = ? AND tag_status IN ('needs_review', 'confirmed') ${dirFilter}
  `).run(...params);
}

/** Move a shelved (skipped) album back into the review queue. */
export function unshelveAlbum(mb_release_id, album_dir = null) {
  const dirFilter = album_dir == null ? '' : `AND COALESCE(mb_album_dir, '') = ?`;
  const params    = album_dir == null ? [mb_release_id] : [mb_release_id, album_dir];
  db.prepare(`
    UPDATE files SET tag_status = 'needs_review'
    WHERE mb_release_id = ? AND tag_status = 'skipped' ${dirFilter}
  `).run(...params);
}

/** Return paginated shelved (skipped) albums. */
export function getShelvedAlbums(page = 1) {
  const offset = (Math.max(1, Number(page) || 1) - 1) * _TWS_PAGE_SIZE;
  const albums = db.prepare(`
    SELECT mb_release_id, COALESCE(mb_album_dir,'') AS mb_album_dir, mb_album, mb_artist, mb_year,
           COUNT(*) AS track_count,
           MAX(aaFile) AS album_art
    FROM files
    WHERE tag_status = 'skipped' AND mb_release_id IS NOT NULL
    GROUP BY mb_release_id, COALESCE(mb_album_dir, '')
    ORDER BY mb_artist COLLATE NOCASE, mb_album COLLATE NOCASE
    LIMIT ? OFFSET ?
  `).all(_TWS_PAGE_SIZE, offset);
  const countRow = db.prepare(
    `SELECT COUNT(*) AS cnt FROM (
       SELECT DISTINCT mb_release_id, COALESCE(mb_album_dir,'') FROM files WHERE tag_status = 'skipped' AND mb_release_id IS NOT NULL
     )`
  ).get();
  return { albums, total: countRow.cnt, page: Number(page), pageSize: _TWS_PAGE_SIZE };
}

/** Find tracks where normalised file tags already match MB tags (casing/punctuation only).
    Returns their rows; caller updates DB + disk. */
export function getCasingOnlyCandidates() {
  const rows = db.prepare(`
    SELECT filepath, vpath, title, artist, album, year, track,
           mb_title, mb_artist, mb_album, mb_year, mb_track
    FROM files
    WHERE tag_status = 'needs_review'
      AND mb_enrichment_status = 'done'
      AND mb_release_id IS NOT NULL
  `).all();

  const norm = s => (s || '').toLowerCase().replaceAll(/[^a-z0-9]/g, '');

  return rows.filter(r => {
    const titleOk  = !r.mb_title  || norm(r.title)  === norm(r.mb_title);
    const artistOk = !r.mb_artist || norm(r.artist) === norm(r.mb_artist);
    const albumOk  = !r.mb_album  || norm(r.album)  === norm(r.mb_album);
    const yearOk   = !r.mb_year   || Math.abs((r.year || 0) - r.mb_year) <= 1;
    return titleOk && artistOk && albumOk && yearOk;
  });
}

export function getHomeSummary(userId, vpaths, todayStart, weekStart, timeWindows) {
  // songs played today
  const todayCount = db.prepare(
    'SELECT COUNT(*) AS c FROM play_events WHERE user_id=? AND started_at>=?'
  ).get(userId, todayStart).c;

  // songs played this week
  const weekCount = db.prepare(
    'SELECT COUNT(*) AS c FROM play_events WHERE user_id=? AND started_at>=?'
  ).get(userId, weekStart).c;

  // listening streak: consecutive calendar days (UTC midnight boundaries) with at least 1 play.
  // Single query fetches all distinct day-buckets descending — avoids up to 365 individual queries.
  const DAY_MS = 86400000;
  let streak = 0;
  {
    const dayBuckets = db.prepare(
      'SELECT DISTINCT CAST(started_at / 86400000 AS INTEGER) AS b FROM play_events WHERE user_id=? ORDER BY b DESC LIMIT 366'
    ).all(userId).map(r => r.b);
    const todayBucket = Math.floor(todayStart / DAY_MS);
    if (dayBuckets.length > 0) {
      const mostRecent = dayBuckets[0];
      // Only count a streak if the most recent play day is today or yesterday
      // (today may have no plays yet — still counts yesterday's streak as active)
      if (mostRecent === todayBucket || mostRecent === todayBucket - 1) {
        let expected = mostRecent;
        for (const b of dayBuckets) {
          if (b === expected) { streak++; expected--; }
          else break;
        }
      }
    }
  }

  // How many days of play history do we have?
  const earliestRow = db.prepare('SELECT MIN(started_at) AS t FROM play_events WHERE user_id=?').get(userId);
  const dataSpanDays = earliestRow?.t ? Math.floor((todayStart - earliestRow.t) / DAY_MS) : 0;

  // Temporal sections: query each eligible window for distinct songs played
  const vpathSet = new Set(vpaths);
  const stmtWindow = db.prepare(`
    SELECT DISTINCT pe.file_hash, f.title, f.artist, f.album, f.aaFile, f.filepath, f.vpath
    FROM play_events pe
    LEFT JOIN files f ON f.hash = pe.file_hash
    WHERE pe.user_id = ? AND pe.started_at >= ? AND pe.started_at < ?
    LIMIT 10
  `);
  const sections = [];
  for (const w of (timeWindows || [])) {
    if (dataSpanDays < (w.minDays || 0)) continue;
    const rows = stmtWindow.all(userId, w.from, w.to);
    const songs = rows.filter(r => r.vpath && vpathSet.has(r.vpath));
    if (songs.length) sections.push({ key: w.key, songs });
  }

  return { todayCount, weekCount, streak, dataSpanDays, sections };
}

// ── BPM & Key Analysis ─────────────────────────────────────────────────────

export function getBpmStats() {
  return db.prepare(`
    SELECT
      COUNT(*) AS total,
      COUNT(CASE WHEN bpm IS NOT NULL THEN 1 END) AS has_bpm,
      COUNT(CASE WHEN musical_key IS NOT NULL THEN 1 END) AS has_key,
      COUNT(CASE WHEN bpm_source = 'tag' THEN 1 END) AS source_tag,
      COUNT(CASE WHEN bpm_source = 'acousticbrainz' THEN 1 END) AS source_ab,
      COUNT(CASE WHEN bpm_source = 'essentia' THEN 1 END) AS source_essentia,
      COUNT(CASE WHEN acoustid_status = 'found' AND mbid IS NOT NULL THEN 1 END) AS ab_eligible,
      COUNT(CASE WHEN acoustid_status = 'found' AND mbid IS NOT NULL AND (ab_status IS NULL OR ab_status = 'error') THEN 1 END) AS ab_queued,
      COUNT(CASE WHEN ab_status = 'done' THEN 1 END) AS ab_done,
      COUNT(CASE WHEN ab_status = 'not_found' THEN 1 END) AS ab_not_found,
      COUNT(CASE WHEN ab_status = 'error' THEN 1 END) AS ab_errors,
      COUNT(CASE WHEN (bpm IS NULL OR musical_key IS NULL) AND bpm_status IS NULL THEN 1 END) AS essentia_queued,
      COUNT(CASE WHEN bpm_status = 'done' THEN 1 END) AS essentia_done,
      COUNT(CASE WHEN bpm_status = 'error' THEN 1 END) AS essentia_errors
    FROM files
    WHERE format IS NOT NULL
  `).get();
}

export function resetAbErrors() {
  const r = db.prepare(`UPDATE files SET ab_status = NULL WHERE ab_status = 'error'`).run();
  return r.changes;
}

export function resetAbNotFound() {
  const r = db.prepare(`UPDATE files SET ab_status = NULL WHERE ab_status = 'not_found'`).run();
  return r.changes;
}

export function resetEssentiaErrors() {
  const r = db.prepare(`UPDATE files SET bpm_status = NULL WHERE bpm_status = 'error'`).run();
  return r.changes;
}

export function resetAllBpmData() {
  const r = db.prepare(`
    UPDATE files SET bpm = NULL, musical_key = NULL, bpm_source = NULL,
                     ab_status = NULL, bpm_status = NULL
    WHERE format IS NOT NULL
  `).run();
  return r.changes;
}

// ── BPM Genre-Matrix Correction (Phase 2) ──────────────────────────────────
//
// Genre-window families: map keyword patterns to [minBpm, maxBpm] ranges.
// - Keywords are matched case-insensitively anywhere in the genre string.
// - Families are checked in priority order (DnB must come before Electronic
//   to avoid "jungle techno" being caught by Electronic first).
// - Only corrects bpm_source = 'essentia' rows.
// - A single correction step only: halve OR double once.

const _GENRE_FAMILIES = [
  // [ familyName, keywords[], minBpm, maxBpm ]
  ['dnb',         ['drum and bass', 'drum & bass', 'd&b', 'dnb', 'jungle'],         155, 190],
  ['disco',       ['disco'],                                                          95, 135],
  ['hiphop',      ['hip-hop', 'hip hop', 'rap', 'trap', 'r&b', 'rnb', 'soul', 'funk'], 60, 115],
  ['reggae',      ['reggae', 'dancehall', 'dub'],                                    60, 105],
  ['electronic',  ['house', 'euro house', 'euro-house', 'eurodance', 'dance',
                   'club', 'trance', 'techno', 'electronic', 'electro'],            115, 145],
  // Pop/Rock: no correction — too wide a range of real tempos.
  // Explicitly listed so we can report "no-correction" families in dry-run.
  ['pop',         ['top 40', 'pop rock', 'pop', 'rock'],                            null, null],
];

function _matchGenreFamily(genre) {
  const g = String(genre ?? '').toLowerCase();
  if (!g.trim()) return null;
  for (const [family, keywords, min, max] of _GENRE_FAMILIES) {
    if (keywords.some(kw => g.includes(kw))) return { family, min, max };
  }
  return null;
}

function _applyCorrection(bpm, min, max) {
  if (min === null) return null; // no-correction family
  if (bpm > max) {
    const half = Math.round(bpm / 2 * 10) / 10;
    return half >= min && half <= max ? half : null; // only if result lands in window
  }
  if (bpm < min) {
    const doubled = Math.round(bpm * 2 * 10) / 10;
    return doubled >= min && doubled <= max ? doubled : null; // only if result lands in window
  }
  return null; // already in window
}

/**
 * Run (or dry-run) genre-based BPM octave correction.
 * @param {boolean} dryRun  – if true: analyse only, write nothing
 * @returns {{ dryRun, changed, skipped, noGenre, noFamily, alreadyOk,
 *             byFamily: Record<string, {halved:number, doubled:number, skipped:number}> }}
 */
export function genreCorrectBpm(dryRun = false) {
  const rows = db.prepare(`
    SELECT filepath, vpath, bpm, genre, title, artist
    FROM files
    WHERE bpm_source = 'essentia'
      AND bpm IS NOT NULL
      AND bpm > 0
      AND format IS NOT NULL
  `).all();

  const _writeCorrection = db.prepare(`
    UPDATE files SET bpm = ?, bpm_raw = ?, bpm_status = 'genre-corrected'
    WHERE filepath = ? AND vpath = ?
  `);

  let changed = 0, skipped = 0, noGenre = 0, noFamily = 0, alreadyOk = 0;
  const byFamily = {};
  const corrections = dryRun ? [] : null;

  for (const [f] of _GENRE_FAMILIES) {
    byFamily[f] = { halved: 0, doubled: 0, skipped: 0 };
  }

  for (const row of rows) {
    if (!row.genre?.trim()) { noGenre++; continue; }
    const match = _matchGenreFamily(row.genre);
    if (!match) { noFamily++; continue; }

    const { family, min, max } = match;
    const corrected = _applyCorrection(row.bpm, min, max);

    if (corrected === null) {
      alreadyOk++;
      byFamily[family].skipped++;
      continue;
    }

    if (corrected < 40 || corrected > 300) { skipped++; continue; } // sanity guard

    if (dryRun) {
      corrections.push({
        family,
        filepath:  row.filepath,
        vpath:     row.vpath,
        title:     row.title  || row.filepath.split('/').at(-1),
        artist:    row.artist ?? '—',
        genre:     row.genre,
        bpm:       Math.round(row.bpm * 10) / 10,
        corrected,
      });
    } else {
      _writeCorrection.run(corrected, row.bpm, row.filepath, row.vpath);
    }

    if (corrected < row.bpm) byFamily[family].halved++;
    else                      byFamily[family].doubled++;
    changed++;
  }

  return { dryRun, changed, skipped, noGenre, noFamily, alreadyOk, byFamily, corrections };
}

/**
 * Apply a user-selected subset of dry-run corrections.
 * @param {Array<{filepath:string, vpath:string, bpm:number, corrected:number}>} corrections
 * @returns {number} rows actually updated
 */
export function genreCorrectBpmSelected(corrections) {
  const stmt = db.prepare(`
    UPDATE files SET bpm = ?, bpm_raw = ?, bpm_status = 'genre-corrected'
    WHERE filepath = ? AND vpath = ? AND bpm_source = 'essentia'
  `);
  let count = 0;
  for (const { filepath, vpath, corrected, bpm } of corrections) {
    const r = stmt.run(corrected, bpm, filepath, vpath);
    count += r.changes;
  }
  return count;
}

/**
 * Undo genre-matrix correction — restore bpm_raw where bpm_status='genre-corrected'.
 */
export function genreCorrectBpmUndo() {
  const r = db.prepare(`
    UPDATE files
    SET bpm = bpm_raw, bpm_status = 'done', bpm_raw = NULL
    WHERE bpm_status = 'genre-corrected' AND bpm_raw IS NOT NULL
  `).run();
  return r.changes;
}

/**
 * Find similar songs to the given track hash.
 *
 * Similarity is scored as a weighted sum of:
 *   - BPM proximity (within ±10% or ±5 BPM window)
 *   - Musical key compatibility (same key, relative key, dominant key)
 *
 * Returns up to `limit` rows from `files` table, ordered by similarity score.
 * Each row includes: filepath, vpath, title, artist, album, bpm, musical_key, hash, aaFile
 */
export function getSimilarSongs(hash, limit = 50) {
  // Get reference track data
  const ref = db.prepare(
    'SELECT bpm, musical_key FROM files WHERE hash = ? AND format IS NOT NULL'
  ).get(hash);
  if (!ref) return [];

  const { bpm, musical_key } = ref;
  if (!bpm && !musical_key) return [];

  const refCode = toCamelot(musical_key);
  const bpmRef = bpm || 0;
  const BPM_WINDOW = Math.max(5, bpmRef * 0.1); // ±10% or ±5 BPM

  // Build SQL to push BPM window and/or key filter into the DB so the index is
  // used — avoids loading the full library into JS just to discard most rows.
  const clauses = ['format IS NOT NULL', 'hash != ?'];
  const params = [hash];

  if (bpm) {
    clauses.push('bpm BETWEEN ? AND ?');
    params.push(bpmRef - BPM_WINDOW, bpmRef + BPM_WINDOW);
  } else if (musical_key) {
    // No BPM — filter to rows that have a key value at all
    clauses.push('musical_key IS NOT NULL');
  }

  // Cap the candidate set to avoid JS-side OOM on very large libraries.
  // Camelot scoring keeps the result quality the same — we just bound the walk.
  const CANDIDATE_LIMIT = 2000;
  const sql = `
    SELECT filepath, vpath, title, artist, album, bpm, musical_key, hash, aaFile
    FROM files
    WHERE ${clauses.join(' AND ')}
    LIMIT ${CANDIDATE_LIMIT}
  `;

  // Score in JS: Camelot wheel arithmetic can't be expressed in SQLite
  const rows = db.prepare(sql).all(...params);

  const scored = [];
  for (const row of rows) {
    let score = 0;
    if (row.bpm && bpm) {
      const diff = Math.abs(row.bpm - bpmRef);
      if (diff <= BPM_WINDOW) score += 1 - diff / (BPM_WINDOW * 2);
    }
    if (musical_key && row.musical_key) {
      if (row.musical_key === musical_key || (refCode && toCamelot(row.musical_key) === refCode)) score += 2;
      else if (camelotCompat(musical_key, row.musical_key)) score += 1;
    }
    if (score > 0) scored.push({ ...row, _score: score });
  }

  scored.sort((a, b) => b._score - a._score);
  return scored.slice(0, limit);
}


// ── Smart Playlist ML ─────────────────────────────────────────────────────

/** Get a single slot profile row for (userId, slot). Returns null if absent. */
export function spGetProfile(userId, slot) {
  return db.prepare(
    'SELECT * FROM sp_slot_profiles WHERE user_id = ? AND slot = ?'
  ).get(userId, slot) ?? null;
}

/** Insert or replace a slot profile. */
export function spUpsertProfile(userId, slot, profileJson, playCount, lastEventId) {
  db.prepare(
    `INSERT INTO sp_slot_profiles (user_id, slot, profile, play_count, last_event_id, updated_at)
     VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT(user_id, slot) DO UPDATE SET
       profile = excluded.profile,
       play_count = excluded.play_count,
       last_event_id = excluded.last_event_id,
       updated_at = excluded.updated_at`
  ).run(userId, slot, profileJson, playCount, lastEventId, Date.now());
}

/**
 * Get play_events for a user that come after a given event ID,
 * ordered ascending so the EMA is applied chronologically.
 */
export function spGetNewEvents(userId, afterId) {
  return db.prepare(
    `SELECT id, file_hash, started_at, played_ms, completed
     FROM play_events
     WHERE user_id = ? AND id > ?
     ORDER BY id ASC`
  ).all(userId, afterId);
}

const DLNA_TRACK_COLUMNS = 'title, artist, album, year, genre, filepath, vpath, aaFile, duration, track, disk, hash';

export function getDlnaTrack(vpath, filepath) {
  return db.prepare(`SELECT ${DLNA_TRACK_COLUMNS} FROM files WHERE vpath = ? AND filepath = ? LIMIT 1`).get(vpath, filepath);
}

// sources: [{ dbVpath, prefix }] — the DLNA-enabled folders (prefix null = the whole vpath)
export function getDlnaTracks(sources) {
  if (!sources.length) return [];
  const where = _sourcesWhere(sources);
  return db.prepare(`SELECT ${DLNA_TRACK_COLUMNS} FROM files WHERE ${where.sql}`).all(...where.params);
}

export function spGetTrackFeatures(hash) {
  return db.prepare(
    `SELECT f.genre, f.year, f.bpm, f.musical_key, f.duration
     FROM files f
     WHERE f.hash = ? AND f.format IS NOT NULL
     LIMIT 1`
  ).get(hash) ?? null;
}

/**
 * Get ALL tracks with feature data for a given list of vpaths.
 * Used by the playlist generator to score the whole library.
 *
 * @param {string[]} vpaths
 * @returns {object[]} rows with vpath, filepath, artist, genre, year, bpm, musical_key, duration
 */
export function spGetAllTracksWithFeatures(vpaths) {
  if (!Array.isArray(vpaths) || vpaths.length === 0) return [];
  const placeholders = vpaths.map(() => '?').join(',');
  // GROUP BY hash deduplicates identical audio files stored at multiple paths.
  // MIN(f.rowid) picks the first-indexed copy; all copies have the same features.
  return db.prepare(
    `SELECT f.vpath, f.filepath,
            MIN(f.artist) AS artist,
            f.genre, f.year, f.bpm, f.musical_key, f.duration
     FROM files f
     WHERE f.format IS NOT NULL AND f.hash IS NOT NULL
       AND f.hash != 'd41d8cd98f00b204e9800998ecf8427e'
       AND f.vpath IN (${placeholders})
     GROUP BY f.hash`
  ).all(...vpaths);
}

/** Get a cached generated playlist row for (userId, slot). Returns null if absent. */
export function spGetGeneratedPlaylist(userId, slot) {
  return db.prepare(
    'SELECT * FROM sp_generated_playlists WHERE user_id = ? AND slot = ?'
  ).get(userId, slot) ?? null;
}

/** Insert or replace a generated playlist. */
export function spUpsertGeneratedPlaylist(userId, slot, tracksJson) {
  db.prepare(
    `INSERT INTO sp_generated_playlists (user_id, slot, tracks, generated_at)
     VALUES (?, ?, ?, ?)
     ON CONFLICT(user_id, slot) DO UPDATE SET
       tracks = excluded.tracks,
       generated_at = excluded.generated_at`
  ).run(userId, slot, tracksJson, Date.now());
}

/**
 * Return distinct user IDs that have at least one play_event.
 * The generator iterates over these to build and cache playlists.
 */
export function spGetAllUserIds() {
  return db.prepare(
    'SELECT DISTINCT user_id FROM play_events'
  ).all().map(r => r.user_id);
}

/**
 * Admin status: per-user per-slot profile summary + last generated times.
 */
export function spGetStats() {
  const profiles = db.prepare(
    `SELECT user_id, slot, play_count, updated_at
     FROM sp_slot_profiles
     ORDER BY user_id, slot`
  ).all();
  const generated = db.prepare(
    `SELECT user_id, slot, generated_at,
            json_array_length(tracks) AS track_count
     FROM sp_generated_playlists
     ORDER BY user_id, slot`
  ).all();
  // Live play_events count per user per time-slot (based on local hour of play start).
  // Uses SQLite strftime to bucket by local time so the slot matches what the generator sees.
  const slotCounts = db.prepare(
    `SELECT user_id,
       SUM(CASE WHEN CAST(strftime('%H', datetime(started_at/1000, 'unixepoch', 'localtime')) AS INTEGER) BETWEEN 6  AND 10 THEN 1 ELSE 0 END) AS morning,
       SUM(CASE WHEN CAST(strftime('%H', datetime(started_at/1000, 'unixepoch', 'localtime')) AS INTEGER) BETWEEN 11 AND 16 THEN 1 ELSE 0 END) AS afternoon,
       SUM(CASE WHEN CAST(strftime('%H', datetime(started_at/1000, 'unixepoch', 'localtime')) AS INTEGER) BETWEEN 17 AND 21 THEN 1 ELSE 0 END) AS evening,
       SUM(CASE WHEN CAST(strftime('%H', datetime(started_at/1000, 'unixepoch', 'localtime')) AS INTEGER) NOT BETWEEN 6  AND 21 THEN 1 ELSE 0 END) AS night
     FROM play_events
     GROUP BY user_id`
  ).all();
  return { profiles, generated, slotCounts };
}

/**
 * Delete all slot profiles (and generated playlists) for a user.
 * After this the generator will start from scratch for that user.
 */
export function spResetProfiles(userId) {
  db.prepare('DELETE FROM sp_slot_profiles WHERE user_id = ?').run(userId);
  db.prepare('DELETE FROM sp_generated_playlists WHERE user_id = ?').run(userId);
}

// ── Subsonic Bookmarks ───────────────────────────────────────────────────────

/** Return all bookmarks for a user as { song_id, position, comment, created, changed }[] */
export function getBookmarks(username) {
  return db.prepare(
    'SELECT song_id, position, comment, created, changed FROM bookmarks WHERE username = ? ORDER BY changed DESC'
  ).all(username);
}

/** Upsert a bookmark (position in milliseconds). */
export function saveBookmark(username, songId, position, comment) {
  const now = Date.now();
  db.prepare(`
    INSERT INTO bookmarks (username, song_id, position, comment, created, changed)
    VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT(username, song_id) DO UPDATE SET position=excluded.position, comment=excluded.comment, changed=excluded.changed
  `).run(username, songId, position ?? 0, comment ?? null, now, now);
}

/** Delete a bookmark by song_id for a user. */
export function deleteBookmark(username, songId) {
  db.prepare('DELETE FROM bookmarks WHERE username = ? AND song_id = ?').run(username, songId);
}

// ── Subsonic Play Queue ──────────────────────────────────────────────────────

/** Return the saved play queue for a user, or null if none. */
export function getPlayQueue(username) {
  return db.prepare(
    'SELECT current_id, position_ms, changed, changed_by, song_ids FROM play_queues WHERE username = ?'
  ).get(username) ?? null;
}

/** Upsert the play queue for a user. song_ids must be a JSON-serialised array of song ID strings. */
export function savePlayQueue(username, currentId, positionMs, changedBy, songIds) {
  db.prepare(`
    INSERT INTO play_queues (username, current_id, position_ms, changed, changed_by, song_ids)
    VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT(username) DO UPDATE SET
      current_id  = excluded.current_id,
      position_ms = excluded.position_ms,
      changed     = excluded.changed,
      changed_by  = excluded.changed_by,
      song_ids    = excluded.song_ids
  `).run(username, currentId ?? null, positionMs ?? 0, Date.now(), changedBy ?? null, songIds ?? '[]');
}

/** Return vpath values present in `files` that are not in the supplied Set of known vpaths. */
export function getOrphanedVpaths(knownVpaths) {
  const rows = db.prepare('SELECT DISTINCT vpath FROM files').all();
  return rows.map(r => r.vpath).filter(v => !knownVpaths.has(v));
}

/**
 * Find a single song matching a title + artist (case-insensitive) across the
 * given vpaths. Used by getSimilarSongs / getTopSongs to map Last.fm results
 * to local tracks. Returns the first matching file row or null.
 */
export function findSongByTitleArtist(title, artist, vpaths, username) {
  if (!vpaths?.length || !title || !artist) return null;
  const placeholders = vpaths.map(() => '?').join(',');
  const row = db.prepare(`
    SELECT f.*, um.pc AS playCount, um.lp AS lastPlayed, um.starred, um.rating
    FROM files f
    LEFT JOIN user_metadata um ON um.hash = f.hash AND um.user = ?
    WHERE f.vpath IN (${placeholders})
      AND LOWER(f.title) = LOWER(?)
      AND LOWER(COALESCE(f.album_artist, f.artist, '')) = LOWER(?)
    LIMIT 1
  `).get(username, ...vpaths, title, artist);
  return row ?? null;
}

/**
 * Every song credited to an artist (track artist, case-insensitive, or album
 * artist) with the requesting user's metadata and the play count summed over
 * all users. Used by Subsonic getTopSongs.
 */
export function getArtistSongsWithPlays(artist, vpaths, username) {
  if (!vpaths?.length || !artist) return [];
  const vIn = inClause('f.vpath', vpaths);
  const rows = db.prepare(`
    SELECT f.rowid AS id, f.*, um.rating, um.starred, um.lp AS lastPlayed, um.pc AS playCount,
           (SELECT COALESCE(SUM(u2.pc), 0) FROM user_metadata u2 WHERE u2.hash = f.hash) AS totalPlays
    FROM files f
    LEFT JOIN user_metadata um ON um.hash = f.hash AND um.user = ?
    WHERE ${vIn.sql}
      AND (lower(trim(f.artist)) = lower(trim(?)) OR COALESCE(f.album_artist, f.artist) = ?)
  `).all(username, ...vIn.params, artist, artist);
  return rows.map(mapFileRow);
}

/**
 * Album-level Subsonic album lists (getAlbumList/getAlbumList2): one row per
 * album, ordered by the album's newest addition, the user's latest play, the
 * user's play total, the user's average rating, year, or name within a genre.
 * Returns the same shape as getAllAlbumIds. null for an unsupported type.
 */
export function getAlbumListRows(type, vpaths, username, opts = {}) {
  const filtered = vpathFilter(vpaths, null);
  if (filtered.length === 0) return [];
  const vIn = inClause('f.vpath', filtered);
  const pf = prefixClause(opts.filepathPrefix, 'f.filepath');
  const size = Math.max(0, Number(opts.size) || 10);
  const offset = Math.max(0, Number(opts.offset) || 0);
  const params = [...vIn.params, ...pf.params];
  let join = '';
  let where = '';
  let order;
  switch (type) {
    case 'newest':
      order = 'MAX(CASE WHEN f.ts > unixepoch() THEN 0 ELSE f.ts END) DESC';
      break;
    case 'recent':
      join = 'JOIN user_metadata um ON um.hash = f.hash AND um.user = ?';
      where = ' AND um.lp > 0';
      order = 'MAX(um.lp) DESC';
      break;
    case 'frequent':
      join = 'JOIN user_metadata um ON um.hash = f.hash AND um.user = ?';
      where = ' AND um.pc > 0';
      order = 'SUM(um.pc) DESC, MAX(um.lp) DESC';
      break;
    case 'highest':
      join = 'JOIN user_metadata um ON um.hash = f.hash AND um.user = ?';
      where = ' AND um.rating > 0';
      order = 'AVG(um.rating) DESC, COUNT(*) DESC';
      break;
    case 'byYear': {
      const from = Number.parseInt(opts.fromYear, 10) || 0;
      const to = Number.parseInt(opts.toYear, 10) || 9999;
      where = ' AND f.year BETWEEN ? AND ?';
      params.push(Math.min(from, to), Math.max(from, to));
      order = from > to ? 'MAX(f.year) DESC, f.album COLLATE NOCASE' : 'MAX(f.year) ASC, f.album COLLATE NOCASE';
      break;
    }
    case 'byGenre': {
      const genre = String(opts.genre || '').trim();
      where = " AND (f.genre = ? OR (',' || REPLACE(REPLACE(REPLACE(f.genre, ';', ','), '/', ','), ', ', ',') || ',') LIKE ? ESCAPE '\\')";
      params.push(genre, '%,' + genre.replaceAll(/[%_\\]/g, String.raw`\$&`) + ',%');
      order = 'f.album COLLATE NOCASE';
      break;
    }
    default:
      return null;
  }
  if (join) params.unshift(username);
  return db.prepare(`
    SELECT f.album_id, MAX(f.artist_id) AS artist_id, MAX(f.album) AS album, MAX(f.artist) AS artist,
           MAX(f.album_artist) AS album_artist, MAX(f.year) AS year, MAX(f.aaFile) AS aaFile,
           MAX(f.genre) AS genre, MAX(f.mb_release_id) AS mb_release_id,
           COUNT(*) AS songCount, CAST(SUM(f.duration) AS INTEGER) AS totalDuration, MAX(f.ts) AS ts
    FROM files f ${join}
    WHERE ${vIn.sql}${pf.sql}${where}
      AND f.album_id IS NOT NULL AND f.album IS NOT NULL AND TRIM(f.album) != ''
    GROUP BY f.album_id
    ORDER BY ${order}
    LIMIT ? OFFSET ?
  `).all(...params, size, offset);
}

/** Delete all rows from `files` whose vpath is in the supplied array. Returns number deleted. */
export function deleteOrphanedVpathRows(vpaths) {
  if (!vpaths.length) return 0;
  const placeholders = vpaths.map(() => '?').join(',');
  const result = db.prepare(`DELETE FROM files WHERE vpath IN (${placeholders})`).run(...vpaths);
  return result.changes;
}

// ── Subsonic API Keys ─────────────────────────────────────────────────────────

export function getApiKeysByUsername(username) {
  return db.prepare(
    'SELECT id, username, api_key, label, created FROM subsonic_api_keys WHERE username = ? ORDER BY created DESC'
  ).all(username);
}

export function getUsernameByApiKey(apiKey) {
  const row = db.prepare(
    'SELECT username FROM subsonic_api_keys WHERE api_key = ?'
  ).get(apiKey);
  return row?.username ?? null;
}

export function insertApiKey(username, apiKey, label) {
  db.prepare(
    'INSERT INTO subsonic_api_keys (username, api_key, label, created) VALUES (?, ?, ?, ?)'
  ).run(username, apiKey, label ?? null, Date.now());
}

export function deleteApiKeyById(id, username) {
  const result = db.prepare(
    'DELETE FROM subsonic_api_keys WHERE id = ? AND username = ?'
  ).run(id, username);
  return result.changes > 0;
}

function deleteAllApiKeysByUsername(username) {
  db.prepare('DELETE FROM subsonic_api_keys WHERE username = ?').run(username);
}

// ── Passkeys ─────────────────────────────────────────────────────────────────

export function getPasskeysByUsername(username) {
  return db.prepare(
    'SELECT id, username, credential_id, public_key, counter, transports, device_type, backed_up, friendly_name, created_at, last_used_at FROM passkeys WHERE username = ? ORDER BY created_at DESC'
  ).all(username);
}

export function getPasskeyByCredentialId(credentialId) {
  return db.prepare(
    'SELECT id, username, credential_id, public_key, counter, transports, device_type, backed_up, friendly_name, created_at, last_used_at FROM passkeys WHERE credential_id = ?'
  ).get(credentialId) ?? null;
}

export function insertPasskey({ username, credentialId, publicKey, counter, transports, deviceType, backedUp, friendlyName }) {
  db.prepare(
    'INSERT INTO passkeys (username, credential_id, public_key, counter, transports, device_type, backed_up, friendly_name, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
  ).run(username, credentialId, publicKey, counter, transports ?? null, deviceType ?? null, backedUp ? 1 : 0, friendlyName ?? null, Date.now());
}

export function updatePasskeyCounter(credentialId, counter) {
  db.prepare(
    'UPDATE passkeys SET counter = ?, last_used_at = ? WHERE credential_id = ?'
  ).run(counter, Date.now(), credentialId);
}

export function deletePasskeyById(id, username) {
  const result = db.prepare(
    'DELETE FROM passkeys WHERE id = ? AND username = ?'
  ).run(id, username);
  return result.changes > 0;
}

function deleteAllPasskeysByUsername(username) {
  db.prepare('DELETE FROM passkeys WHERE username = ?').run(username);
}

const _USER_TABLES = [
  ['user_metadata', 'user'], ['playlists', 'user'], ['shared_playlists', 'user'],
  ['user_settings', 'username'], ['radio_stations', 'user'], ['radio_schedules', 'username'],
  ['smart_playlists', 'user'], ['bookmarks', 'username'], ['play_queues', 'username'],
  ['play_events', 'user_id'], ['listening_sessions', 'user_id'], ['radio_play_events', 'user_id'],
  ['podcast_play_events', 'user_id'], ['sp_slot_profiles', 'user_id'], ['sp_generated_playlists', 'user_id'],
];

export function deleteAllUserData(username) {
  db.exec('BEGIN');
  try {
    db.prepare('DELETE FROM podcast_episodes WHERE feed_id IN (SELECT id FROM podcast_feeds WHERE user = ?)').run(username);
    db.prepare('DELETE FROM podcast_feeds WHERE user = ?').run(username);
    for (const [table, col] of _USER_TABLES) db.prepare(`DELETE FROM ${table} WHERE ${col} = ?`).run(username);
    deleteAllApiKeysByUsername(username);
    deleteAllPasskeysByUsername(username);
    db.exec('COMMIT');
  } catch (e) { db.exec('ROLLBACK'); throw e; }
}

// ── Album-Art Workshop ────────────────────────────────────────────────────────
// album_art_workshop: one row per art-less album folder (album_key = "vpath|album_id").
// album_art_shelf: folder prefixes the admin hid from the workshop.

export function artWorkshopEnsureTables() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS album_art_workshop (
      album_key       TEXT PRIMARY KEY,
      vpath           TEXT NOT NULL,
      album_id        TEXT,
      dir             TEXT NOT NULL,
      album           TEXT,
      artist          TEXT,
      status          TEXT,
      suggestions     TEXT,
      last_attempt_ts INTEGER,
      attempts        INTEGER DEFAULT 0,
      outcome         TEXT,
      applied_cover   TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_aaw_status ON album_art_workshop(status);
    CREATE TABLE IF NOT EXISTS album_art_shelf (
      vpath  TEXT NOT NULL,
      prefix TEXT NOT NULL,
      ts     INTEGER,
      PRIMARY KEY (vpath, prefix)
    );
  `);
  for (const col of [
    'top_source TEXT',        // primary suggestion source — enables a paginated source filter
    'prev_aaFile TEXT',       // snapshot before apply — for true restore/undo
    'prev_art_source TEXT',
    'prev_cover_file TEXT',
    'prev_cover_backup TEXT', // filename of the backed-up folder cover (cover.velvet-prev.jpg)
    'applied_aaFile TEXT',    // the aaFile this workshop wrote (for the Applied view)
    'had_art INTEGER',        // 1 if the album already had art before this apply
  ]) {
    try { db.exec(`ALTER TABLE album_art_workshop ADD COLUMN ${col}`); } catch { /* already exists */ }
  }
  db.exec('CREATE INDEX IF NOT EXISTS idx_aaw_top_source ON album_art_workshop(top_source)');
}

export function artWorkshopShelves() {
  return db.prepare('SELECT vpath, prefix, ts FROM album_art_shelf ORDER BY vpath, prefix').all();
}

export function artWorkshopAudioFilepaths() {
  return db.prepare('SELECT vpath, filepath FROM files WHERE format IS NOT NULL').all();
}

// Albums (folder = album, via the folder-based album_id) where no track has art
export function artWorkshopArtlessAlbums() {
  return db.prepare(`
    SELECT vpath, album_id,
           MIN(filepath)                          AS sample_filepath,
           MAX(album)                             AS album,
           MAX(COALESCE(album_artist, artist))    AS artist,
           MAX(year)                              AS year,
           COUNT(*)                               AS track_count
    FROM files
    WHERE format IS NOT NULL
    GROUP BY vpath, album_id
    HAVING MAX(NULLIF(aaFile, '')) IS NULL
  `).all();
}

export function artWorkshopReleaseId(vpath, albumId) {
  return db.prepare(
    'SELECT mb_release_id FROM files WHERE vpath = ? AND album_id = ? AND mb_release_id IS NOT NULL LIMIT 1'
  ).get(vpath, albumId)?.mb_release_id || null;
}

const _artUpsertCandidateSql = `
  INSERT INTO album_art_workshop (album_key, vpath, album_id, dir, album, artist, status, attempts)
  VALUES (?, ?, ?, ?, ?, ?, 'pending', 0)
  ON CONFLICT(album_key) DO UPDATE SET dir = excluded.dir, album = excluded.album, artist = excluded.artist`;

export function artWorkshopUpsertCandidate(c) {
  db.prepare(_artUpsertCandidateSql).run(c.albumKey, c.vpath, c.albumId, c.dir, c.album || null, c.artist || null);
}

// Upserts the current candidates and forgets rows no longer art-less, keeping applied/skipped history
export function artWorkshopReconcile(candidates) {
  const keep = new Set(candidates.map(c => c.albumKey));
  const ins = db.prepare(_artUpsertCandidateSql);
  const del = db.prepare('DELETE FROM album_art_workshop WHERE album_key = ?');
  db.exec('BEGIN');
  try {
    for (const c of candidates) ins.run(c.albumKey, c.vpath, c.albumId, c.dir, c.album || null, c.artist || null);
    for (const r of db.prepare('SELECT album_key, status FROM album_art_workshop').all()) {
      if (!keep.has(r.album_key) && r.status !== 'applied' && r.status !== 'skipped') del.run(r.album_key);
    }
    db.exec('COMMIT');
  } catch (e) {
    try { db.exec('ROLLBACK'); } catch { /* no txn */ }
    throw e;
  }
}

export function artWorkshopAllRows() {
  return db.prepare('SELECT album_key, vpath, album_id, dir, album, artist, status, last_attempt_ts FROM album_art_workshop').all();
}

export function artWorkshopRow(albumKey) {
  return db.prepare('SELECT * FROM album_art_workshop WHERE album_key = ?').get(albumKey);
}

export function artWorkshopSaveSuggestions(albumKey, suggestions, status, ts) {
  db.prepare(`
    UPDATE album_art_workshop
    SET suggestions = ?, status = ?, last_attempt_ts = ?, attempts = attempts + 1, outcome = ?, top_source = ?
    WHERE album_key = ?
  `).run(JSON.stringify(suggestions), status, ts, status, suggestions[0]?.source || null, albumKey);
}

// The art an album's tracks point at now (first track)
export function artWorkshopAlbumArt(vpath, albumId) {
  return db.prepare('SELECT aaFile, art_source, cover_file FROM files WHERE vpath = ? AND album_id = ? LIMIT 1').get(vpath, albumId);
}

export function artWorkshopSetAlbumArt(vpath, albumId, aaFile, artSource, coverFile) {
  db.prepare('UPDATE files SET aaFile = ?, art_source = ?, cover_file = ? WHERE vpath = ? AND album_id = ?')
    .run(aaFile, artSource, coverFile, vpath, albumId);
}

// The first apply snapshots the original art (COALESCE keeps it across re-applies). prev: { aaFile, artSource, coverFile } or nulls
export function artWorkshopMarkApplied(albumKey, { source, ts, aaFile, prev, prevCoverBackup, hadArt }) {
  db.prepare(
    `UPDATE album_art_workshop SET
       status = 'applied', applied_cover = ?, outcome = 'applied', last_attempt_ts = ?,
       applied_aaFile = ?,
       prev_aaFile      = COALESCE(prev_aaFile, ?),
       prev_art_source  = COALESCE(prev_art_source, ?),
       prev_cover_file  = COALESCE(prev_cover_file, ?),
       prev_cover_backup= COALESCE(prev_cover_backup, ?),
       had_art          = COALESCE(had_art, ?)
     WHERE album_key = ?`
  ).run(source, ts, aaFile, prev.aaFile, prev.artSource, prev.coverFile, prevCoverBackup, hadArt, albumKey);
}

export function artWorkshopClearApplied(albumKey, status, ts) {
  db.prepare(
    `UPDATE album_art_workshop SET status = ?, applied_cover = NULL, outcome = NULL,
       applied_aaFile = NULL, prev_aaFile = NULL, prev_art_source = NULL,
       prev_cover_file = NULL, prev_cover_backup = NULL, had_art = NULL, last_attempt_ts = ?
     WHERE album_key = ?`
  ).run(status, ts, albumKey);
}

export function artWorkshopStatusCounts() {
  return db.prepare('SELECT status, COUNT(*) AS n FROM album_art_workshop GROUP BY status').all();
}

export function artWorkshopSourceCounts() {
  return db.prepare("SELECT top_source AS s, COUNT(*) AS n FROM album_art_workshop WHERE status = 'suggested' GROUP BY top_source").all();
}

function _artCandidateWhere({ status, source, q }) {
  const clauses = [];
  const params  = [];
  if (status) { clauses.push('status = ?'); params.push(status); }
  if (source) { clauses.push('top_source = ?'); params.push(source); }
  if (q) {
    clauses.push('(dir LIKE ? OR album LIKE ? OR artist LIKE ?)');
    const like = '%' + q + '%';
    params.push(like, like, like);
  }
  return { sql: clauses.length ? 'WHERE ' + clauses.join(' AND ') : '', params };
}

const ART_CANDIDATE_ORDER = "ORDER BY (status = 'suggested') DESC, artist, album";

// Every matching folder, no paging (for "select all found")
export function artWorkshopCandidateKeys(filter) {
  const w = _artCandidateWhere(filter);
  return db.prepare(`SELECT album_key, vpath, dir FROM album_art_workshop ${w.sql} ${ART_CANDIDATE_ORDER}`).all(...w.params);
}

// -> { total, rows } with rows.liveAaFile = the cover the album's tracks show now
export function artWorkshopCandidates(filter, limit, offset) {
  const w = _artCandidateWhere(filter);
  const liveArt = db.prepare('SELECT aaFile FROM files WHERE vpath = ? AND album_id = ? AND aaFile IS NOT NULL LIMIT 1');
  const rows = db.prepare(`
    SELECT album_key, vpath, album_id, dir, album, artist, status, suggestions, applied_cover,
           applied_aaFile, top_source, last_attempt_ts
    FROM album_art_workshop ${w.sql} ${ART_CANDIDATE_ORDER}
    LIMIT ? OFFSET ?
  `).all(...w.params, limit, offset)
    .map(r => ({ ...r, liveAaFile: r.status === 'applied' ? (liveArt.get(r.vpath, r.album_id)?.aaFile || null) : null }));
  const total = db.prepare(`SELECT COUNT(*) AS n FROM album_art_workshop ${w.sql}`).get(...w.params).n;
  return { total, rows };
}

// Any album (also ones with art) whose album/artist matches, max 40
export function artWorkshopFindAlbums(q) {
  const like = '%' + q + '%';
  return db.prepare(`
    SELECT vpath, album_id,
           MIN(filepath)                        AS sample_filepath,
           MAX(album)                           AS album,
           MAX(COALESCE(album_artist, artist))  AS artist,
           MAX(aaFile)                          AS aaFile,
           COUNT(*)                             AS track_count
    FROM files
    WHERE format IS NOT NULL AND (album LIKE ? OR artist LIKE ? OR album_artist LIKE ?)
    GROUP BY vpath, album_id
    ORDER BY artist, album
    LIMIT 40
  `).all(like, like, like);
}

export function artWorkshopAlbumInfo(vpath, albumId) {
  return db.prepare(`
    SELECT MIN(filepath) AS sample, MAX(album) AS album,
           MAX(COALESCE(album_artist, artist)) AS artist, MAX(aaFile) AS aaFile
    FROM files WHERE vpath = ? AND album_id = ?
  `).get(vpath, albumId);
}

// -> rows changed
export function artWorkshopSkip(albumKey, ts) {
  return db.prepare(
    `UPDATE album_art_workshop SET status = 'skipped', outcome = 'skipped', last_attempt_ts = ? WHERE album_key = ?`
  ).run(ts, albumKey).changes;
}

// folders: [{ vpath, prefix }]. Shelving drops the folder's workshop rows except applied ones. -> rows removed
export function artWorkshopShelve(folders, ts) {
  const ins = db.prepare('INSERT INTO album_art_shelf (vpath, prefix, ts) VALUES (?, ?, ?) ON CONFLICT(vpath, prefix) DO NOTHING');
  const del = db.prepare(`DELETE FROM album_art_workshop WHERE vpath = ? AND (dir = ? OR dir LIKE ? || '/%') AND status != 'applied'`);
  let removed = 0;
  for (const f of folders) {
    ins.run(f.vpath, f.prefix, ts);
    removed += del.run(f.vpath, f.prefix, f.prefix).changes;
  }
  return removed;
}

// -> shelf entries removed
export function artWorkshopUnshelve(folders) {
  const del = db.prepare('DELETE FROM album_art_shelf WHERE vpath = ? AND prefix = ?');
  let changed = 0;
  for (const f of folders) changed += del.run(f.vpath, f.prefix).changes;
  return changed;
}

// ── Artist enrichment queue ───────────────────────────────────────────────────

// Artists with no image and no enrichment re-enter the normal hydration queue. -> rows changed
export function resetFetchForUnenrichedArtists() {
  return db.prepare(`
    UPDATE artists_normalized SET last_fetched = NULL
    WHERE last_fetched IS NOT NULL AND (image_file IS NULL OR image_file = '')
      AND bio IS NULL AND fanart_file IS NULL AND genre IS NULL
  `).run().changes;
}

// Artists that have an image but no TheAudioDB enrichment (fanart, genre), most-played first
export function getArtistsWithImageMissingEnrichment(limit) {
  return db.prepare(`
    SELECT artist_clean FROM artists_normalized
    WHERE image_file IS NOT NULL AND image_file != '' AND fanart_file IS NULL AND genre IS NULL
    ORDER BY song_count DESC NULLS LAST, artist_clean COLLATE NOCASE
    LIMIT ?
  `).all(limit).map(r => r.artist_clean);
}

// ── Artist-albums diagnostics (admin) ─────────────────────────────────────────

// Every distinct COALESCE(album_artist, artist) of tracks that mention the name anywhere, with track counts
export function diagEffectiveArtistValues(name) {
  const like = `%${name}%`;
  return db.prepare(`
    SELECT DISTINCT COALESCE(album_artist, artist) AS effective, COUNT(*) AS track_count
    FROM files
    WHERE COALESCE(album_artist, artist) LIKE ? OR artist LIKE ? OR album_artist LIKE ?
    GROUP BY COALESCE(album_artist, artist)
    ORDER BY track_count DESC
  `).all(like, like, like);
}

export function diagNormalizedArtist(name) {
  return db.prepare(
    'SELECT artist_clean, artist_raw_variants, vpaths_json, song_count FROM artists_normalized WHERE lower(artist_clean) = lower(?)'
  ).get(name);
}

// -> [{ album, dir, vpath }] for one exact effective-artist value
export function diagAlbumsForEffectiveArtist(effective) {
  return db.prepare(`
    SELECT DISTINCT album, rtrim(filepath, replace(filepath, '/', '')) AS dir, vpath
    FROM files
    WHERE COALESCE(album_artist, artist) = ?
    ORDER BY album
  `).all(effective).map(r => ({ album: r.album, dir: r.dir, vpath: r.vpath }));
}

// ── Duplicate workshop ────────────────────────────────────────────────────────
// Group rows carry paths / fmts as '||'-joined "vpath/filepath" and format lists.

const DUP_GROUP_COLS = String.raw`
  COUNT(*) AS c,
  GROUP_CONCAT(vpath || '/' || filepath, '||') AS paths,
  GROUP_CONCAT(COALESCE(format,''), '||') AS fmts,
  MIN(duration) AS min_dur,
  MAX(duration) AS max_dur`;

// Same file hash
export function dupExactGroups() {
  return db.prepare(String.raw`
    SELECT hash, ${DUP_GROUP_COLS},
      COALESCE(MIN(title),'') AS title, COALESCE(MIN(artist),'') AS artist, COALESCE(MIN(album),'') AS album
    FROM files
    WHERE hash IS NOT NULL AND hash != '' AND duration IS NOT NULL AND duration > 0
    GROUP BY hash HAVING c > 1 ORDER BY c DESC
  `).all();
}

// Same audio_hash, leaving out rows whose file hash is already an exact-duplicate group
export function dupAudioGroups() {
  return db.prepare(String.raw`
    SELECT audio_hash, ${DUP_GROUP_COLS},
      COALESCE(MIN(title),'') AS title, COALESCE(MIN(artist),'') AS artist, COALESCE(MIN(album),'') AS album
    FROM files
    WHERE audio_hash IS NOT NULL AND audio_hash != ''
      AND duration IS NOT NULL AND duration > 0
      AND (hash IS NULL OR hash = '' OR hash NOT IN (SELECT hash FROM files WHERE hash IS NOT NULL AND hash != '' AND duration > 0 GROUP BY hash HAVING COUNT(*) > 1))
    GROUP BY audio_hash HAVING c > 1 ORDER BY c DESC
  `).all();
}

// fullPaths: ["vpath/filepath"] -> their non-empty file hashes
export function dupHashesForPaths(fullPaths) {
  return db.prepare(
    `SELECT hash FROM files WHERE vpath || '/' || filepath IN (${fullPaths.map(() => '?').join(',')}) AND hash IS NOT NULL AND hash != ''`
  ).all(...fullPaths).map(r => r.hash);
}

// Same normalised artist + title (duration closeness is judged by the caller)
export function dupSimilarGroups() {
  return db.prepare(String.raw`
    SELECT lower(trim(COALESCE(artist,''))) AS a, lower(trim(COALESCE(title,''))) AS t, ${DUP_GROUP_COLS},
      COALESCE(MIN(artist),'') AS artist_display, COALESCE(MIN(title),'') AS title_display, COALESCE(MIN(album),'') AS album_display
    FROM files
    WHERE artist IS NOT NULL AND artist != '' AND artist != 'Artist'
      AND title  IS NOT NULL AND title  != ''
      AND duration IS NOT NULL AND duration > 0
    GROUP BY a, t HAVING c > 1 ORDER BY c DESC
  `).all();
}

// Every track with a content hash (audio_hash, else file hash), for folder fingerprints
export function dupContentHashedTracks() {
  return db.prepare(String.raw`
    SELECT vpath || '/' || filepath AS fullpath,
      COALESCE(NULLIF(audio_hash,''), NULLIF(hash,'')) AS content_hash,
      COALESCE(artist,'') AS artist, COALESCE(album,'') AS album
    FROM files
    WHERE COALESCE(NULLIF(audio_hash,''), NULLIF(hash,'')) IS NOT NULL
  `).all();
}

// ── Genre enricher ────────────────────────────────────────────────────────────
// Values are per file row but uniform per artist; every count is of distinct artists.

const GE_GENRE = { lastfm: 'genre_lastfm', mb: 'genre_mb', discogs: 'genre_discogs' };
const GE_STATE = { lastfm: 'genre_enrich_lastfm', mb: 'genre_enrich_mb', discogs: 'genre_enrich_discogs' };
const GE_HAS_ARTIST = "artist IS NOT NULL AND trim(artist) != ''";
const GE_ANY_QUEUED = '(genre_enrich_lastfm IS NULL OR genre_enrich_mb IS NULL OR genre_enrich_discogs IS NULL)';
const GE_ALL_DONE = 'genre_enrich_lastfm IS NOT NULL AND genre_enrich_mb IS NOT NULL AND genre_enrich_discogs IS NOT NULL';
const GE_UNREVIEWED = '(genre_user_reviewed IS NULL OR genre_user_reviewed = 0)';
const GE_CONSENSUS = String.raw`
  genre_lastfm  IS NOT NULL AND trim(genre_lastfm)  != ''
  AND genre_mb      IS NOT NULL AND trim(genre_mb)      != ''
  AND genre_discogs IS NOT NULL AND trim(genre_discogs) != ''
  AND lower(trim(genre_lastfm)) = lower(trim(genre_mb))
  AND lower(trim(genre_mb))     = lower(trim(genre_discogs))`;
// Exactly two sources agree and the third has no value; the CASE yields the agreed genre.
const GE_MAJORITY_PAIRS = [
  ['genre_lastfm', 'genre_mb', 'genre_discogs'],
  ['genre_lastfm', 'genre_discogs', 'genre_mb'],
  ['genre_mb', 'genre_discogs', 'genre_lastfm'],
].map(([a, b, missing]) => ({
  value: a,
  sql: `(lower(trim(${a})) = lower(trim(${b})) AND ${a} IS NOT NULL AND trim(${a}) != '' AND ${b} IS NOT NULL AND trim(${b}) != '' AND (${missing} IS NULL OR trim(${missing}) = ''))`,
}));
const GE_MAJORITY = `(${GE_MAJORITY_PAIRS.map(p => p.sql).join(' OR ')})`;

const _geCount = (where, ...params) => db.prepare(`SELECT COUNT(DISTINCT lower(trim(artist))) c FROM files WHERE ${where}`).get(...params)?.c ?? 0;

export function genreEnricherArtistsQueued() {
  return _geCount(`${GE_ANY_QUEUED} AND ${GE_HAS_ARTIST}`);
}

export function genreEnricherStats() {
  const bucket = state => ({
    ok:     _geCount(`${state} = 'ok'`),
    nf:     _geCount(`${state} = 'nf'`),
    error:  _geCount(`${state} = 'error'`),
    queued: _geCount(`${state} IS NULL AND ${GE_HAS_ARTIST}`),
  });
  const lf = bucket(GE_STATE.lastfm);
  const mb = bucket(GE_STATE.mb);
  const dg = bucket(GE_STATE.discogs);
  // enriched: all three sources processed, not yet decided in the compare screen; applied: decided
  const enriched = _geCount(`${GE_ALL_DONE} AND ${GE_UNREVIEWED}`);
  const applied = _geCount('genre_user_reviewed = 1');
  return {
    total: _geCount(GE_HAS_ARTIST),
    byState: { lastfm: lf, mb, discogs: dg },
    enriched, applied,
    fillableEmpty: _geCount(`${GE_ALL_DONE} AND ${GE_UNREVIEWED} AND (genre IS NULL OR trim(genre) = '')`),
    consensus: _geCount(`${GE_ALL_DONE} AND ${GE_UNREVIEWED} AND ${GE_CONSENSUS}`),
    majority: _geCount(`${GE_UNREVIEWED} AND ${GE_MAJORITY}`),
    artistsQueued: genreEnricherArtistsQueued(),
    artistsNf: _geCount("genre_enrich_lastfm = 'nf' AND genre_enrich_mb = 'nf' AND genre_enrich_discogs = 'nf'"),
    done: enriched + applied,
    found: _geCount(`(genre_lastfm IS NOT NULL OR genre_mb IS NOT NULL OR genre_discogs IS NOT NULL) AND ${GE_HAS_ARTIST}`),
    queued: lf.queued + mb.queued + dg.queued,
    lfQueue: lf.queued, mbQueue: mb.queued, dgQueue: dg.queued,
    not_found: lf.nf + mb.nf + dg.nf,
    errors: lf.error + mb.error + dg.error,
    bySource: { lastfm: lf.ok, mb: mb.ok, discogs: dg.ok },
  };
}

// Boot-time schema + one-shot data repairs. -> { legacyMigrated, legacyCleared, lowercased, nulFixed, junkSkipped }
export function genreEnricherMigrate() {
  const tryExec = sql => { try { db.exec(sql); } catch { /* column/index already exists */ } };
  for (const col of ['genre_lastfm', 'genre_mb', 'genre_discogs', 'genre_enrich_lastfm', 'genre_enrich_mb', 'genre_enrich_discogs', 'genre_lastfm_src']) {
    tryExec(`ALTER TABLE files ADD COLUMN ${col} TEXT`);
  }
  tryExec('CREATE INDEX IF NOT EXISTS idx_files_genre_enrich_lastfm  ON files(genre_enrich_lastfm)');
  tryExec('CREATE INDEX IF NOT EXISTS idx_files_genre_enrich_mb      ON files(genre_enrich_mb)');
  tryExec('CREATE INDEX IF NOT EXISTS idx_files_genre_enrich_discogs ON files(genre_enrich_discogs)');
  // WHERE lower(trim(artist)) = ? becomes an index seek (apply, set-genre, compare GROUP BY)
  tryExec('CREATE INDEX IF NOT EXISTS idx_files_artist_lc ON files(lower(trim(artist)))');
  tryExec('ALTER TABLE files ADD COLUMN genre_user_reviewed INTEGER DEFAULT 0');

  // Legacy genre_lastfm_src sentinels → per-source state columns. Strictly one-shot: each UPDATE only
  // touches rows the worker never wrote, and the sentinel column is cleared afterwards.
  const untouched = 'genre_enrich_lastfm IS NULL AND genre_enrich_mb IS NULL AND genre_enrich_discogs IS NULL';
  const legacy = [
    "UPDATE files SET genre_enrich_lastfm = 'ok' WHERE genre_lastfm_src = 'lastfm' AND genre_lastfm IS NOT NULL",
    "UPDATE files SET genre_mb = genre_lastfm, genre_enrich_mb = 'ok', genre_enrich_lastfm = 'nf', genre_lastfm = NULL WHERE genre_lastfm_src = 'mb'",
    "UPDATE files SET genre_discogs = genre_lastfm, genre_enrich_discogs = 'ok', genre_enrich_lastfm = 'nf', genre_enrich_mb = 'nf', genre_lastfm = NULL WHERE genre_lastfm_src = 'discogs'",
    "UPDATE files SET genre_enrich_lastfm = 'nf' WHERE genre_lastfm_src = 'lastfm-nf'",
    "UPDATE files SET genre_enrich_lastfm = 'nf', genre_enrich_mb = 'nf' WHERE genre_lastfm_src = 'mb-nf'",
    "UPDATE files SET genre_enrich_lastfm = 'nf', genre_enrich_mb = 'nf', genre_enrich_discogs = 'nf' WHERE genre_lastfm_src = 'nf'",
  ];
  let legacyMigrated = 0;
  for (const sql of legacy) legacyMigrated += db.prepare(`${sql} AND ${untouched}`).run().changes;
  const legacyCleared = db.prepare('UPDATE files SET genre_lastfm_src = NULL WHERE genre_lastfm_src IS NOT NULL').run().changes;

  // Lowercase every genre column so "Pop" (Discogs) and "pop" (Last.fm) compare equal; a no-op once clean
  let lowercased = 0;
  for (const col of ['genre', 'genre_lastfm', 'genre_mb', 'genre_discogs']) {
    lowercased += db.prepare(`UPDATE files SET ${col} = lower(${col}) WHERE ${col} IS NOT NULL AND ${col} != lower(${col})`).run().changes;
  }

  // Some encoders separate multi-value frames with NUL; truncate at the first NUL
  let nulFixed = 0;
  for (const col of ['artist', 'album_artist', 'title', 'album']) {
    nulFixed += db.prepare(`UPDATE files SET ${col} = substr(${col}, 1, instr(${col}, char(0)) - 1) WHERE instr(${col}, char(0)) > 0`).run().changes;
  }
  if (nulFixed > 0) db.exec('REINDEX idx_files_artist_lc');

  // Pure-digit artists (years, track numbers; 1–6 digits, so "10cc" and "2Pac" stay) never match a source
  const junkWhere = [1, 2, 3, 4, 5, 6].map(n => `trim(artist) GLOB '${'[0-9]'.repeat(n)}'`).join(' OR ');
  const junkSkipped = db.prepare(
    `UPDATE files SET genre_enrich_lastfm = 'nf', genre_enrich_mb = 'nf', genre_enrich_discogs = 'nf'
       WHERE ${GE_ANY_QUEUED} AND ${GE_HAS_ARTIST} AND (${junkWhere})`
  ).run().changes;

  return { legacyMigrated, legacyCleared, lowercased, nulFixed, junkSkipped };
}

// Clears one state value ('error' | 'nf') with its genre, for one source or all. -> rows changed
export function genreEnricherClearState(value, source) {
  const sources = source ? [source] : Object.keys(GE_STATE);
  let total = 0;
  for (const s of sources) {
    total += db.prepare(`UPDATE files SET ${GE_STATE[s]} = NULL, ${GE_GENRE[s]} = NULL WHERE ${GE_STATE[s]} = ?`).run(value).changes;
  }
  return total;
}

export function genreEnricherResetSource(source) {
  const g = GE_GENRE[source], s = GE_STATE[source];
  return db.prepare(`UPDATE files SET ${g} = NULL, ${s} = NULL WHERE ${g} IS NOT NULL OR ${s} IS NOT NULL`).run().changes;
}

// Clears every source result; genre and genre_user_reviewed are kept
export function genreEnricherResetAll() {
  const cols = [...Object.values(GE_GENRE), ...Object.values(GE_STATE), 'genre_lastfm_src'];
  return db.prepare(`UPDATE files SET ${cols.map(c => `${c} = NULL`).join(', ')} WHERE ${cols.map(c => `${c} IS NOT NULL`).join(' OR ')}`).run().changes;
}

// filter: 'enriched' | 'empty' | 'applied'. -> { total, rows }
export function genreEnricherCompare({ filter, search, currentGenre, limit, offset }) {
  let where = filter === 'applied' ? 'genre_user_reviewed = 1' : `${GE_ALL_DONE} AND ${GE_UNREVIEWED}`;
  if (filter === 'empty') where += " AND (genre IS NULL OR trim(genre) = '')";
  const params = [];
  if (search) { where += ' AND lower(trim(artist)) LIKE lower(trim(?))'; params.push(`%${search}%`); }
  if (currentGenre) { where += ' AND lower(trim(genre)) = lower(trim(?))'; params.push(currentGenre); }
  const rows = db.prepare(String.raw`
    SELECT artist,
           COUNT(*) AS file_count,
           MAX(genre) AS current_genre,
           MAX(genre_lastfm)  AS lastfm_genre,
           MAX(genre_mb)      AS mb_genre,
           MAX(genre_discogs) AS discogs_genre,
           MAX(genre_enrich_lastfm)  AS lf_state,
           MAX(genre_enrich_mb)      AS mb_state,
           MAX(genre_enrich_discogs) AS dg_state,
           /* artist_raw_variants is a JSON array: match the raw value as a quoted entry */
           (SELECT an.artist_clean FROM artists_normalized an
              WHERE an.artist_raw_variants LIKE '%"' || replace(files.artist, '"', '\"') || '"%'
              LIMIT 1) AS display_name
    FROM files
    WHERE ${where}
    GROUP BY lower(trim(artist))
    ORDER BY artist COLLATE NOCASE
    LIMIT ? OFFSET ?`).all(...params, limit, offset);
  return { total: _geCount(where, ...params), rows };
}

// items: [{ artist, source }] with source 'lastfm' | 'mb' | 'discogs' | 'keep' ('keep' marks reviewed only). -> files updated
export function genreEnricherApply(items) {
  let total = 0;
  for (const { artist, source } of items) {
    if (source === 'keep') {
      db.prepare('UPDATE files SET genre_user_reviewed = 1 WHERE lower(trim(artist)) = lower(trim(?))').run(artist);
      continue;
    }
    const col = GE_GENRE[source];
    total += db.prepare(
      `UPDATE files SET genre = lower(${col}), genre_user_reviewed = 1 WHERE lower(trim(artist)) = lower(trim(?)) AND ${col} IS NOT NULL AND trim(${col}) != ''`
    ).run(artist).changes;
  }
  return total;
}

// -> artists updated
export function genreEnricherApplyConsensus() {
  const where = `${GE_CONSENSUS} AND ${GE_UNREVIEWED}`;
  const artists = _geCount(where);
  db.prepare(`UPDATE files SET genre = lower(trim(genre_lastfm)), genre_user_reviewed = 1 WHERE ${where}`).run();
  return artists;
}

// -> artists updated
export function genreEnricherApplyMajority() {
  const where = `${GE_UNREVIEWED} AND ${GE_MAJORITY}`;
  const artists = _geCount(where);
  const pick = GE_MAJORITY_PAIRS.map(p => `WHEN ${p.sql} THEN ${p.value}`).join(' ');
  db.prepare(`UPDATE files SET genre = lower(trim(CASE ${pick} END)), genre_user_reviewed = 1 WHERE ${where}`).run();
  return artists;
}

// Fills a blank genre. source 'preferred' = MusicBrainz → Discogs → Last.fm. -> artists updated
export function genreEnricherApplyAllEmpty(source) {
  const value = source === 'preferred' ? 'COALESCE(genre_mb, genre_discogs, genre_lastfm)' : GE_GENRE[source];
  const where = `(genre IS NULL OR trim(genre) = '') AND ${value} IS NOT NULL AND trim(${value}) != ''`;
  const artists = _geCount(where);
  db.prepare(`UPDATE files SET genre = lower(${value}) WHERE ${where}`).run();
  return artists;
}

// value null clears the genre. -> files updated
export function genreEnricherSetGenre(artist, value) {
  return db.prepare('UPDATE files SET genre = ?, genre_user_reviewed = 1 WHERE lower(trim(artist)) = lower(trim(?))').run(value, artist).changes;
}
