# Auto-DJ — soft-scoring architecture

Auto-DJ picks the next song by fetching a broad batch of candidates and
scoring every one of them — nothing except collections/paths, minimum
rating, the keyword filter, and the track-length window can outright exclude
a song. This replaced an
earlier "hard filter + escalating fallback tier" design (tier 1 → BPM-only
fallback → free pick) that had to keep growing every time a combination of
hard filters (BPM + key + genre + similar-artist) proved too restrictive for
a real library.

## Candidate batches are not queue batches

Velvet deliberately separates **finding candidates** from **committing the
next song**:

1. The server returns a broad pool of up to 500 possible tracks.
2. The client evaluates the whole pool against the current musical context.
3. Exactly one winner is added as the next queue item.
4. When playback advances, the next decision starts again from the new current
   song and the updated rolling history.

This preserves pairwise continuity. Similar-artist relationships can move from
artist to artist, BPM and era can drift smoothly, harmonic compatibility follows
the current key, and genre escape reacts to what was actually selected. A large
precommitted queue would freeze all of those decisions against an old reference
track and make setting changes slow to take effect.

The one-track lookahead is prefetched shortly after playback starts. NEXT is
therefore immediate in normal use without exposing network batch size as a user
preference or trading away fresh musical context.

## Philosophy

Every musical signal is "nice to have" — if a candidate matches, it earns more
points; if not, it just scores lower, it is never removed from the pool.
Only four things are true hard filters:

1. **Collections / paths** — the selected Auto-DJ vpath scope.
2. **Minimum rating** — songs below the floor are never candidates.
3. **Keyword filter** — explicitly excludes certain songs/artists/albums by
   substring match (this one stays exclusionary on purpose).
4. **Track-length window** (`djDurationEnabled` + `djMinDuration`/
   `djMaxDuration`, in seconds) — an optional min/max track length, sent to
   the server as `minDuration`/`maxDuration` and enforced as a hard SQL
   filter (`_appendDurationFilter()` in
   [src/db/sqlite-backend.js](../src/db/sqlite-backend.js)), same category as
   minimum rating. `djAllowUnknownDuration` controls whether tracks with no
   scanned duration (`NULL`) are included; default excludes them. Never
   relaxed — an over-narrow window 400s rather than serving a track outside
   it (see `POST /api/v1/db/random-songs` in
   [docs/API/db_random-songs.md](API/db_random-songs.md)).

Everything else — similar-artist mode, genre filter, BPM continuity,
harmonic (Camelot) mixing — is additive scoring only:

| Signal | Weight (when similar-artist data exists) | Notes |
|---|---|---|
| Similar-artist ([source](similar-artists.md): ListenBrainz, TIDAL or Last.fm) | 35% | Redistributed into BPM/genre/harmonic when the source has no data for the current artist, or Similar Artists mode is off |
| BPM continuity | 25% (~44.4% when the artist weight is redistributed in proportion 25:13:7) | Blended reference: 60% current-song BPM + 40% session base/anchor |
| Genre | 13% (~23.1% when redistributed) | Blends the user's explicit whitelist/blacklist (soft, not a hard gate) with a genre-compatibility matrix, scored against the current song and the session genre anchor |
| Harmonic (Camelot) mixing | 7% (~12.4% when redistributed) | Uses the *currently playing* song's key directly — no separate locked "anchor" key to track |
| Year/era continuity | 10% (fixed) | Blended reference: 60% current-song year + 40% rolling anchor |
| Artist diversity (cooldown) | 10% (fixed) | Penalises artists played very recently |

On top of the scoring above, `_djPickSong()` also applies one **hard**
artist-repeat floor (`DJ_ARTIST_HARD_FLOOR = 3`): candidates whose artist
matches one of the last 3 played artists are excluded outright, regardless of
score. The match is collaboration-aware: `Eric Prydz` overlaps
`Eric Prydz & Steve Angello`, `Mel & Kim` overlaps
`Mel & Kim vs. Frantique`, and `04. Clean Bandit Fe. Mabel` overlaps
`Clean Bandit` (leaked track number and the `Fe.` shorthand; vinyl-side
prefixes such as `A1.` likewise).
This exists because `_batchRandomSongs()` can legitimately drop the
server-side cooldown list entirely when the similar-artist pool is too narrow
to satisfy both filters at once — without this backstop, the 10% diversity
scoring bonus alone wasn't always enough to outweigh a strong similar-artist/
BPM/genre match for a just-played artist. Falls back to the unfiltered
candidate list if the floor would empty the pool, so Auto-DJ never stalls.

## Candidate flow

1. **Fetch a batch.** `POST /api/v1/db/random-songs` with `returnAll: true`
   returns a candidate pool (see `_batchRandomSongs()` in
   [src/api/db.js](../src/api/db.js)) scoped only to the hard filters above
   (collections, rating, similar-artist list when active, cooldown list).
   No BPM/key/genre params are sent — those are scored client-side.
   **When a similar-artist list is active, the pool is balanced per artist**
   (up to `PER_ARTIST_SAMPLE_CAP=10` songs sampled from EACH similar artist,
   capped overall at `RANDOM_SONGS_BATCH_CAP=500`) — otherwise an artist with
   a much larger catalogue in the library statistically crowds out thinly
   represented artists, so a well-tagged song from a smaller artist might
   never even reach the scoring stage.
2. **Drop keyword-blocked and just-played songs** (`_djSongBlocked()`, last
   ~30 queue entries).
3. **Score every remaining candidate** (`_djScoreSong()`) and take the
   highest score (`_djPickSong()` in [webapp/app.js](../webapp/app.js)).
   Ties are broken randomly.
4. Repeat from scratch for every new "current song" — there is no
   persistent per-session lock on BPM/key; the reference is always derived
   from the currently playing track (blended with a rolling anchor for
   smooth drift), so a change in similar-artist results, BPM, or key on the
   next pick is free to move independently.

Only the single winner is committed to the queue and fed into the next decision
cycle. Lower-ranked candidates remain candidates; they are not appended merely
to fill a requested batch size. This prevents declining-quality queue tails,
unheard songs consuming cooldown history, and stale future picks surviving a
filter change.

Artist cooldown history uses the same overlap keys as the hard floor, so a
collaboration cannot immediately reintroduce a just-played main artist under a
different full credit string.

## Why similar-artist mode gets its own escape hatch

If the [similar-artists source](similar-artists.md) returns no similar artists for the current track (or the artist
lookup fails), the 35% similar-artist weight is redistributed proportionally
into BPM/genre/harmonic instead of being wasted — those signals become the
primary basis for the pick, matching the intent that when one "nice to have"
signal has nothing to offer, the others should matter more, not less.

That redistribution only happens at the start of a session. Mid-session, a
miss keeps the **last list that worked**: when Donna Summer gave a list and the
next pick is an obscure act the source doesn't know, Auto-DJ keeps choosing from
Donna Summer's similar artists until an artist with its own list comes along.
The info strip says so ("staying close to Donna Summer"). Without this, one
unknown artist dropped the similar-artist scope, the next pick came from
anywhere in the library, and Auto-DJ rarely found its way back. A song the
user starts by hand always starts fresh. (`_djNoSimilarFor()` in
`webapp/app.js`.)

## Genre families

The genre score compares **families** — electronic, disco, soft, ambient,
hard, other — through a compatibility matrix (electronic ↔ disco 0.7,
disco ↔ hard 0.05, …). A song's family is `genreFamily` when the server
attached one, else a keyword match on the tag (`_djGenreCat()`). The server
attaches `genre-family` to Auto-DJ candidates only once an admin has approved
genre-family rules in the AI-assist page (per tag, per folder) — see
[ai-assist.md](ai-assist.md). Without rules the keyword match decides, as it
always did.

## Session genre anchor

Genre continuity is scored against two references: the current song (60%) and
the session's **genre anchor** (40%). The anchor is the genre family (disco,
electronic, soft, ambient, hard, other) that dominates the manually started
song (counted twice) and the last 8 Auto-DJ picks. When the current song has
no genre tag, the anchor decides alone instead of every candidate getting the
same neutral score. Like the BPM and year anchors, it stops one off-genre pick
from becoming the new direction. (`_djGenreAnchor()` and
`_djGenreContinuityScore()` in `webapp/app.js`.)

## Similar-artist name resolution (diacritic folding)

Names from the similar-artists source are matched against the library by `resolveArtistNamesForDJ()`
in [src/db/sqlite-backend.js](../src/db/sqlite-backend.js) using three
unioned tiers:

1. Exact case-insensitive match on `artist_clean`.
2. Normalized match — `&` ↔ `and`, whitespace collapsed (SQL-side).
3. Diacritic-folded match — Unicode NFD strips accents (é→e, ö→o), a small
   map folds letters NFD can't decompose (ø, æ, ß, đ, ł, ð, þ) and
   typographic punctuation (curly apostrophes, Unicode hyphens). JS-side via
   a cached folded index over `artists_normalized` (SQLite cannot fold
   diacritics natively; the index is rebuilt when the artist count changes).

Tier 3 is unioned rather than fallback-only, so "Tiësto" and "Tiesto" — or
"Alizée" and "Alizee" held as two separate artist rows — merge into one
variant pool. When the source also gives a MusicBrainz artist ID (ListenBrainz always, Last.fm
often), every library artist whose files carry that ID matches too.

For similar-artist lookup, Velvet queries the full credited artist first. This
matters for canonical duos/groups such as "Mel & Kim": splitting on `&` before
asking the source turns a real artist into two unrelated solo searches. If the
full credit is a collaboration, Velvet then tries the collaboration halves
before splitting duo/group names: `Mel & Kim vs. Frantique` tries `Mel & Kim`
before `Mel` or `Kim`. Fallback also continues when the source returns names that
do not map to library artists.

The collaboration separators are `;`, `feat.`, `ft.`, `fe.`, `featuring`, `vs.`,
`pres.`/`presents`, and a standalone `x`; a leading track number in the artist
tag (`12. Joel Corry Fe. MNEK`) is stripped first. This lives in
[src/util/artist-credit.js](../src/util/artist-credit.js). A shorthand the
split does not know is not cosmetic: the exact credit returns nothing, no part
is tried, and the pick is made without any similar-artist signal — which is
exactly what a stray "Fe." did before it was added (a modern dance run jumped
to an 80s Italo track). `F.` is intentionally not a separator: it is far more
often an initial (`George F. Zimmer`).

## Backward compatibility

`returnAll` is opt-in. Without it, `POST /api/v1/db/random-songs` keeps the
original single-song-per-request behaviour (`_leanRandomPick` /
`_fullLoadFallbackChain` / `_qualityTierFilter` / `_selectRandom` in
`src/api/db.js`) for API clients that still call it that way. No Velvet
client uses that path any more.

## Learning from skips

**Learn from skips** (Auto-DJ settings, on by default, synced as the pref `dj_learn_skips`; `'0'` = off) makes
Auto-DJ play fewer songs like the ones you skip. The code is `src/autodj/skip-learning.js`.

Under the switch, **A skip counts against** has three checkboxes: **Song**, **Artist** and **Genre**, all on by
default. Synced as `dj_learn_skip_songs`, `dj_learn_skip_artists` and `dj_learn_skip_genres`, always stored as
`'1'` or `'0'` (absent = on). A kind that is off adds no penalty: with only **Song** on, a skip never touches the
artist or a broad genre tag; without **Song**, no song is left out of the pool either. The skips are still
recorded, so turning a kind back on brings back what was learned for it. `skipKinds()` decides the kinds (a
caller's own `learnSkips` / `learnSkipKinds` win, otherwise the synced prefs) and `skipProfileFor(user, kinds)`
hands the scorers a profile in which the kinds that are off are empty.

- **What counts.** Only songs Auto-DJ picked itself (`play_events.dj_pick = 1`: the web player sends a pick trace
  with the play start, a room marks its DJ songs). A skip counts when it came early: under 30 s, or under 30 % of
  a long track. A pick played to at least half counts as listened.
- **What it learns.** Per user, over the last 90 days, for every song, artist (the same artist keys as the
  cooldown, so `Artist A feat. B` counts for both) and genre: the skips against the listens. Each event weighs
  half as much after 14 days. The penalty for an artist or genre is `skips / (skips + listens + 2)`, so an artist
  you also listen to a lot is punished little; a genre counts at 70 %. One fresh skip of a song gives it 0.6.
- **How it picks.** Every candidate gets the highest of those as `skipPenalty` (0–1), and both scorers subtract
  `0.15 × skipPenalty` (`_djScoreSong` in the browser, `scoreSong` on the server; the parity test covers it). A
  song skipped twice within 30 days is left out of the pool, unless nothing else is left.
- **Where.** The browser's batch (`random-songs` with `returnAll` adds `metadata['skip-penalty']`), Velvet Rooms
  (the room follows its player's switches), the TV app / Server Remote (`/api/v1/autodj/next`) and the Subsonic
  radio. The profile is cached per user for 10 minutes and rebuilt at every skip.
  The TV app, Server Remote and the Subsonic radio follow the synced prefs. Apps with their own Auto-DJ, such as
  Sharesonic, keep their own settings unless they read these prefs from `GET /api/v1/user/settings`.
- **What you see.** Under the switch: the artists, genres and songs it learned (only the kinds that are on), each
  with a forget button (`POST /api/v1/autodj/learned/forget`), and **Forget everything learned** (`…/learned/reset`). Forgetting stores a
  timestamp in `autodj_forget`; skips from before it are ignored, newer skips count again.

## Clients without their own Auto-DJ (`POST /api/v1/autodj/next`)

`webapp/tizen/app.js` (Samsung TV) and `webapp/server-remote/app.js` (Server
Remote) do not run the scoring themselves: they call
`POST /api/v1/autodj/next` with `{ recent: [filepaths…] (up to 200),
seedFilepath? }` and play the `song` it answers (no `song` when nothing
fits). The server picks with the same engine as Velvet
Rooms and the Subsonic radio below. The TV sends the last queued song as the
seed; the Server Remote sends it only in Similar mode.

The pick uses the Auto-DJ settings saved with the user's account (see
[Settings that follow the account](#settings-that-follow-the-account)):
similar artists, BPM continuity, Base BPM and tolerance, the genre filter, the
keyword filter, learn from skips, the minimum rating and the track-length
window. A `scope.minRating` or a `scope.minDuration` / `scope.maxDuration` in
the request takes the place of the saved value. Without a seed the pick is
random within the scope, so only the hard filters apply (folders, rating,
length window, keywords).

## Settings that follow the account

The web player saves its Auto-DJ settings with the user's account
(`POST /api/v1/user/settings`, see [API/user-settings.md](API/user-settings.md)),
so every browser uses the same ones, and the server-side Auto-DJ reads them
too:

| Setting | Prefs |
|---------|-------|
| Similar artists | `dj_similar` |
| Learn from skips, and what a skip counts against | `dj_learn_skips`, `dj_learn_skip_songs`, `dj_learn_skip_artists`, `dj_learn_skip_genres` |
| Minimum rating | `dj_min_rating` |
| Libraries | `dj_vpaths` |
| Keyword filter | `dj_filter_on`, `dj_filter_words` |
| BPM continuity, tolerance, Base BPM | `dj_bpm_cont`, `dj_bpm_tol`, `dj_bpm_base` |
| Harmonic mixing | `dj_harmonic` |
| Genre filter | `dj_genre_on`, `dj_genre_mode`, `dj_genre_list` |
| Track-length window | `dj_duration_on`, `dj_min_duration`, `dj_max_duration`, `dj_duration_unknown` |

Values are the raw localStorage strings. Switches are stored as `'1'` / `'0'`,
never by removing the key: a key that is missing is sent as `null`, which the
other browsers ignore. A cleared Base BPM is `'0'` (automatic). A browser applies
the values it pulls right away, without a reload.

On the server (`src/autodj/prefs.js`), a genre list entry `GROUP:<name>` is
expanded to that group's genres, as `GET /api/v1/db/genre-groups` builds them
(cached for 10 minutes). Harmonic mixing needs nothing there: the key score is
always part of the scoring, and the switch only sets the Camelot anchor that the
browser's status chip shows.

## Velvet Rooms

A room tops up its own queue on the server: `nextForRoom()` in
`src/autodj/library.js` picks one song with the browser's settings (similar
artists, BPM continuity and tolerance, genre filter, keywords, folders,
minimum rating, length window) and carries the DJ state (artist cooldown,
BPM/year/genre history) from pick to pick. The browser does not prefetch
while it is in a room.

## Server-side radio (Subsonic `getSimilarSongs`, Music Assistant)

The same decision also runs on the server, for clients that only ask "what
comes after this song?" — Music Assistant's radio calls Subsonic
`getSimilarSongs`. `src/autodj/radio.js` plays a session forward without a
browser: for every next track it looks up the similar artists of the
*current* track, builds the candidate pool with the same code as the
endpoint above (`src/autodj/pool.js`, shared with `POST /api/v1/db/random-songs`),
scores it with `src/autodj/scoring.js` and updates the BPM / year / genre /
artist histories the way the browser does when a track starts. The browser
keeps its own copy of the scoring; `test/autodj-parity.test.mjs` evaluates
`_djScoreSong` and friends from `webapp/app.js` and the server module on the
same 3000 fixtures, so the two cannot drift apart silently.

What the radio adds, because it answers with a whole list at once:

- the seed is never returned and no song appears twice — not even another
  version of it ("Hot Stuff" and "Hot Stuff (12" Version)");
- the seed's artist starts in the artist history (no immediate repeat);
- BPM continuity is on (the rolling BPM anchor), tolerance ±8;
- untagged files are only used when nothing else is left (they show as
  "[unknown]" in Music Assistant);
- when the current similar artists are used up, or every artist of a small
  library is in the cooldown list, the pool widens instead of ending early;
- the user's synced Auto-DJ minimum rating, keyword filter, genre filter,
  track-length window, Base BPM and BPM tolerance apply; BPM continuity stays
  on unless the user switched it off (`dj_bpm_cont` = `'0'`); similar artists
  are always used; audiobook and recording folders never are;
- the similar-artist lookup time is capped (3 s for the seed, 0.6 s for the rest
  of the chain); an artist not looked up in time counts as a miss and the
  last list is kept, exactly as above. Lists are cached (30 days in the database and 6 h in
  memory from the source, 30 min resolved to library artists) and the radio's artists are looked up
  in the background, so the next request is fast.

## What the server log shows (`journalctl -fu music.service`)

For the web player the decision is made in the browser, so the server log
carries three compact lines per Auto-DJ track — enough to reconstruct *why* a
pick happened without opening the browser console (server-side picks log their
own line: `[autodj] room pick …` for rooms, `[autodj] radio …` for the
Subsonic radio):

```
[autodj] similar-artists "Martin Solveig Fe. Roy Woods" → 358 from Last.fm via "Martin Solveig", 33 in library
[autodj] pool user=dennis → 447 candidates (similar filter: 34 artists; 896 in scope, 447 after per-artist sampling)
[autodj] ▶ dennis: "Regard — Ride It (Franky Wah Sunset Mix)" score=0.812 cands=447 similar=34 | bpm 122→114.6 key E major→Bb major year 2020→2020 genre dance
```

- **similar-artists** — what the source returned (the log names it: `from
  ListenBrainz`, `from TIDAL`, `from Last.fm`) and which part of the credit
  finally matched. Logged when the list is fetched; the resolved list is then
  reused for 30 minutes (the raw answer for 6 hours in memory, 30 days in the database), so a repeat
  lookup is silent. `→ 0 (tried: …)` means the whole pick ran without the
  similar-artist signal.
- **pool** — the candidate scope the client scored, and any fallback that
  widened it (cooldown list dropped / similar filter dropped).
- **▶** — the pick itself, reported by the client with the play start: score,
  pool size, how many similar artists were in play, whether a genre escape was
  active (`escape=dance`, `(hard)` when the artist filter was dropped for it),
  and the from→to context for BPM, key, year and genre.

Log growth is bounded by construction: every field is capped server-side
(`play-start` schema), strings are truncated and stripped of control
characters, and there are no per-candidate dumps — a full day of Auto-DJ is a
few dozen KB. The file logger's retention (`logRetention`, 14 days by default)
and journald's own limits apply as usual.
