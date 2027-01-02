## v0.11.0 (2027-01-02)

Security updates

### Security

- **minimatch 11.0.10 → 11.0.33** (with `@isaacs/nonrecursive-glob-match`
  1.1.0 → 1.1.15). Fixes the six open Dependabot alerts (four moderate, two
  low): a crafted glob pattern could use a lot of CPU or memory, and the
  pattern cache could mix up options. Velvet loads minimatch through archiver
  and the lint tools but never passes it a pattern, so none of this could be
  triggered, but the version pin in `package.json` also blocked Dependabot's
  own security updates. `npm audit` now reports no vulnerabilities.
- **The admin UI's axios moves from 0.19.2 (2020) to 1.23.0**, the same
  version the server uses. The old browser copy had many published
  advisories; most apply only to Node, and none could be used against the
  admin, but it no longer lags behind.
- **js-cookie removed.** The admin UI only used it to clear the login cookie
  on logout, which is now one line of plain JavaScript, as in the player.
  This clears the js-cookie 2.2.1 advisory.
- **Unused Materialize 1.0.0 files removed.** No page loaded them, but they
  carried four XSS advisories.

### Changed

- axios 1.23.0, fast-xml-parser 5.12.2 and globals 17.15.1 (the open
  Dependabot pull requests).

## v0.10.18 (2027-01-01)

Choose what Auto-DJ learns from skips, the same Auto-DJ in every browser

### Added

- **Choose what "Learn from skips" learns from.** Under the switch, *A skip
  counts against:* Song, Artist and Genre can each be switched off. A kind
  that is off adds no penalty; with Song off no song is left out either. All
  three are on by default, so nothing changes until you switch one off. The
  list of what Auto-DJ learned shows only the kinds that are on; skips are
  still recorded, so switching a kind back on brings back what it learned.
  The choice follows your account and applies in the web player, Velvet
  Rooms, the TV app, Server Remote and Subsonic radio.

### Changed

- **The rest of the Auto-DJ settings follow your account.** BPM continuity
  (with its tolerance and base BPM), harmonic mixing, the genre filter (on/off,
  mode and list) and the track-length filter (on/off, minimum, maximum,
  unknown lengths) now sync between browsers and computers, like similar
  artists, minimum rating, libraries and the keyword filter already did. A
  change from another browser takes effect without a reload. The track-length
  settings were not saved to the account at all before.
- **Server-side Auto-DJ uses those settings too.** The TV app and Server
  Remote (`/api/v1/autodj/next`) now follow BPM continuity, base BPM and
  tolerance, the genre filter (genre groups included) and the length window;
  Subsonic radio (`getSimilarSongs`) follows the genre filter, length window,
  base BPM and tolerance.
- `POST /api/v1/db/random-songs` in batch mode takes `learnSkipKinds`; a
  request without `learnSkips` / `learnSkipKinds` now follows the user's
  synced settings instead of always learning from skips.

### Fixed

- **A setting you switched off could switch itself back on.** Turning a
  setting off removed it from the browser, so the other browsers never heard
  about it, and the next full sync from one of them turned it on again (for
  example similar artists and the keyword filter). Turning Learn from skips
  back on did not reach other browsers. Every synced switch now stores an
  explicit on or off, among them similar artists, learn from skips, the
  keyword filter, dice roll, gapless, ReplayGain, transcoding, auto-resume,
  the bar position, dynamic colours, the home genre/decade rows, the
  downloader format and the pinned view. A switch you turned off before this
  release syncs correctly once you flip it again.

## v0.10.17 (2026-12-29)

Dependency updates

### Dependencies

- **helmet 8.3.0 → 9.0.0** (security headers). No header changes: 9.0
  only rejects invalid options more strictly and needs Node 22 or newer.
  Velvet's settings were already valid.
- **Passkeys: @simplewebauthn/browser 14.2.0 and @simplewebauthn/server
  14.2.1.** The browser library the player loads was still the 13.3.0 copy
  from when passkeys were added; it is now 14.2.0, the same major version as
  the server side.
- **ws 8.23.4** (WebSocket server for Velvet Rooms, jukebox and live
  updates), **file-type 22.4.0** (upload and art type detection),
  **@anthropic-ai/sdk 1.25.0** and, for development only, **eslint
  10.17.0**.

## v0.10.16 (2026-12-28)

Velvet Rooms follows the current Sendspin specification

### Changed

- **Sendspin: up to date with the specification.** Velvet Rooms now follows
  the Sendspin spec as of 1.0.0-rc2 and the fixes after it (spec revision
  ab78a8f, was 2cfe197). Speakers built against the current spec and its
  reference implementation behave as they should:
  - **Strict on broken messages, relaxed on new ones.** A message with an
    invalid field closes the connection, as the spec requires; unknown
    codecs, commands and visualizer types are ignored, so newer devices keep
    working. Device names and messages lose control characters.
  - **Encryption keys are renewed every hour** on a long-running
    connection, without a gap in the music. Messages sent while the keys
    change wait and go out right after.
  - **Speakers hear about the room only once they are ready.** Room state,
    metadata and colours go out after the speaker's first status report, and
    a role that is switched on later waits for its own report.
  - **Colours and covers stay in order.** The colour and cover of the next
    track can no longer arrive before those of the track that is playing.
  - **Room volume** spreads over speakers exactly as the spec rounds it.
  - **Large covers** are scaled to the biggest size the speaker supports,
    keeping their shape.
  - **A speaker that cannot play any format Velvet sends** is not offered
    playback.
  - **A speaker that left for another server stays away**, also when it
    announces itself on the network again.
  - Metadata no longer carries `artwork_url`; covers go through the artwork
    role.
- **Line-in.** A device that starts in a format Velvet cannot play is asked
  once to try another; after a second refusal the line-in stops and the
  admin page says why. Inputs with more than two channels are mixed down in
  the standard channel order, and a FLAC header that does not match the
  stream closes the connection.
- **Lights and visualizers.** Loudness is K-weighted as in broadcast meters,
  levels are measured against a full-scale square wave, channels are
  combined by power, the spectrum is unweighted and nothing is smoothed over
  earlier frames. Hits (`peak`) use the spec's detector. Light rings and
  LED bridges show the same values as with any other Sendspin server.

## v0.10.15 (2026-12-25)

Fourteen new VoltViz scenes that know what's playing

### Added

- **Fourteen new VoltViz scenes.** VoltViz moves from 0.39.1 to 0.52.1:
  Nixie Clock, VU Meter 3D, Split Flap, Ink Marbling, Event Horizon, Code
  Rain, Smoke Rings, Fault Cathedral, Eclipse Rings, Pendulum Wave, Prism
  Bloom, Arc Loom, Hex Tide and Ferrofluid, at the top of the style list (67
  styles, was 53). All fourteen are VoltViz's own code (MIT).
- **VoltViz knows the playing track.** The title, artist, album and cover
  are handed to VoltViz on start and on every track change. Split Flap
  announces the song on its departure board, Nixie Clock spells the title,
  and the cover styles (Blur Image, Background Image, Glitch Background,
  Vinyl, Halftone Pulse, Kintsugi and others) show the real album art instead
  of a placeholder. Covers that are extracted on demand follow as soon as
  they arrive.

### Changed

- **VoltViz: livelier existing scenes.** Upstream gave Fireworks Show
  reflections over water, Disney Drone Show seven formations, Cymatics Sand
  Plate a tongue drum, vinyl record and radio dial, Sheet Music two staves and
  Sungalizer peak hold, and made VU Meter, Data Dashboard, Trails Stream and
  3D Equalizer respond better to loud music and the beat.

### Dependencies

- VoltViz's own bundled libraries: lucide-react 1.94.0.

## v0.10.14 (2026-12-23)

Rename folders, export scan errors, one-click ratings

### Added

- **Rename a folder.** Admin → Directories → **Edit** has a new **Name** field.
  Renaming keeps everything: the library rows, playlists, shared playlists,
  queues, smart playlists, Auto-DJ folder choices and user access move to the
  new name, and Velvet restarts in a few seconds without a rescan. Ratings and
  play history are keyed by file, so they are untouched. Before, the only way
  was to remove the folder and add it again. New endpoint:
  `PATCH /api/v1/admin/directory/name`.
- **Export scan errors.** Admin → Scan Errors has an **Export** button: all
  errors as CSV, one category as CSV (each with its count), or everything as
  JSON. The export has no row limit. New endpoint:
  `GET /api/v1/admin/db/scan-errors/export?type=&format=csv|json`; the list
  endpoint now also returns `typeTotals`.
- **TV and third-party apps on the Apps page**: Velvet TV for Samsung Smart TV,
  Sharesonic for Android, and a pointer to Subsonic apps.

### Changed

- **Rate a song in one click.** Clicking a star in the player bar or in a song
  list sets that many stars right away; clicking the current rating clears it.
  Hovering shows the rating you are about to set. The rating menu in the
  right-click menu still works.
- **Folder names keep spaces and capitals.** Adding `/music/Dub Steppers` now
  suggests `Dub Steppers` instead of `dub-steppers`, and the form accepts
  spaces (the server always did).
- **A smaller theme switcher.** The sidebar shows the current theme on one row;
  click it to pick another. The admin panel now has all five themes (it had
  three), and the default theme for new users can be any of the five.

### Fixed

- **The Android link on the Apps page** pointed to a Play Store page that does
  not exist.
- **Fix Art disappeared on a read-only library.** When Velvet cannot write to
  the folder, the Now Playing window now shows the button greyed out with
  "Library is read-only" instead of hiding it.

## v0.10.13 (2026-12-18)

Auto-DJ learns from skips, live streams in the downloader

### Added

- **Auto-DJ learns from skips.** When you skip an Auto-DJ pick early (within
  30 seconds, or 30 % of a long track), Auto-DJ plays fewer songs like it: the
  same song, the same artist or the same genre. It weighs skips against the
  Auto-DJ picks you did listen to, so an artist you often play is not punished
  for one skip, and recent skips count more than old ones. A song you skip
  twice within 30 days is left out. The new **Learn from skips** switch in the
  Auto-DJ settings is on by default; under it you see what Auto-DJ learned,
  with a forget button per artist, genre or song and a button to forget
  everything. It works in the web player, in Velvet Rooms, in the TV app and
  Server Remote, and for Subsonic radio. Only songs Auto-DJ picked itself
  count, so skipping your own queued songs teaches it nothing. Skips made
  with Auto-DJ on in the last 90 days count from the first start (the plays
  table gets a `dj_pick` column, filled once for existing Auto-DJ plays). New
  endpoints:
  `GET /api/v1/autodj/learned`, `POST /api/v1/autodj/learned/forget` and
  `POST /api/v1/autodj/learned/reset`.
- **Recording live streams in the downloader.** When a link is a stream that
  is live right now, the downloader shows a **Live** badge and asks how many
  hours to record (0.25 to 12). Velvet records for at most that long, then
  saves the audio (and the video, when that switch is on) like any download.
  Without a limit a live stream is refused, so a download can no longer run
  forever. `POST /api/v1/ytdl/` takes `maxHours`; the preview reports `isLive`.
- **Choose the download folder.** With more than one YouTube or recordings
  folder, the downloader shows a **Save to** list (`vpath` in the API, folders
  from the new `GET /api/v1/ytdl/folders`).
- **The downloader asks before downloading a song twice.** When
  `Artist - Title` is already in the folder, it asks whether to download it
  again as a copy instead of silently saving `_1`.

## v0.10.12 (2026-12-17)

Keep the video of a download

### Added

- **The downloader can keep the video as well.** The download form has a new
  **Also save the video** switch, off by default; off, downloads work exactly
  as before. On, Velvet also saves the video next to the audio file, with the
  same name (for example `Artist - Title.opus` and `Artist - Title.mp4`). This
  works for every site yt-dlp supports, such as SVT Play. The video is H.264
  with AAC audio, up to 1080p, so browsers and TVs play it. Video and audio
  come from one download. Velvet itself still plays only the audio; the video
  is a file on disk. Because a concert video can be several gigabytes, the
  player now waits up to 3 hours for a video download, instead of 10 minutes.
  `POST /api/v1/ytdl/` takes a new `video` field, and a finished job reports
  `videoFilePath`, or `videoMissing` when the source had no video.

## v0.10.11 (2026-12-15)

Phone app fixes for iOS

### Fixed

- **Text and covers were cut off in the phone app on iPhone** (issue #144).
  - The home-screen shelves scrolled their first cover flush against the left
    edge, cutting off its title. They now keep the page margin, and the titles
    are as wide as the covers.
  - On short screens such as the iPhone SE, the Now Playing cover kept its full
    size and slid over the song title. The cover now shrinks to the space left,
    and long titles stop after two lines.
  - In landscape the Now Playing cover disappeared and the shuffle and repeat
    buttons fell off the screen. Landscape now shows the cover on the left and
    the title and controls on the right.
  - In landscape, Safari enlarged the text, and content slid under the notch or
    Dynamic Island. The text size is now fixed, and the app keeps clear of the
    notch on both sides.
  - The library filter pills on the search screen were cut off at the right
    edge of the search field. They now scroll across the full width.
  - The sign-in screen used the tall `100vh` height on iOS, so it could need
    scrolling. It now uses the visible screen height.
- **A test could hang the whole test run.** The artist-rebuild worker test
  listened for the worker's exit only after its message arrived, so a worker
  that exited first left the test waiting for ever. The exit listener is now
  attached before the worker starts its work.

## v0.10.10 (2026-12-14)

Velvet name and version in stream requests

### Fixed

- **Radio stations and podcast hosts saw Velvet as "Velvet/5".** Recording or
  playing a radio stream, and fetching podcast feeds and episodes, sent the
  old fixed User-Agent `Velvet/5 …`. They now send
  `Velvet Music Streamer/<version> (RadioRecorder | RadioProxy | PodcastClient; +https://github.com/aroundmyroom/Velvet)`,
  with the version taken from `package.json`.

## v0.10.9 (2026-12-14)

Visualizer fix

### Fixed

- **The visualizer stopped opening after leaving Playing Now through a
  similar artist.** With Visualizer (or Lyrics) open in Playing Now, a click on
  a similar-artist chip opened the artist page without closing the panel, and
  the visualizer was removed from the page with it. Every visualizer button
  then failed (`Cannot read properties of null (reading 'classList')`) until
  the page was reloaded. The panel now closes, and the visualizer goes back to
  its place, whenever another view replaces Playing Now.

## v0.10.8 (2026-12-14)

Security updates, Last.fm without Pro, new VoltViz scenes

### Security

- **minimatch 11.0.5 → 11.0.10** (one high, two moderate). Long wildcard
  patterns compiled in quadratic time, the global pattern cache could keep
  large expansions and exhaust memory, and `minimatch.escape()` could match
  more or less than its input. Velvet reaches it through archiver (zip
  downloads and backups) and the lint tooling. The `overrides` pin in
  `package.json` moves to 11.0.10.
- **cross-spawn 7.0.6 → 7.1.2** (critical, Windows only). Spawning a batch
  file on Windows allowed command injection. It is only used by the lint
  tooling (eslint), never by the running server.

### Added

- **Eight new VoltViz scenes.** VoltViz moves from 0.35.1 to 0.39.1:
  Cymatics Sand Plate, Kintsugi, Caustics Pool, Murmuration, Lamp Theatre,
  Kinetic Pin-Mirrors, Tesla Coil and Liquid Smoke, at the top of the style
  list (53 styles, was 46). All eight are VoltViz's own code (MIT).
- **Every VoltViz style now works without WebGPU.** Pulsar, Oscilloscope,
  Daybreak and Blob Tracker were rewritten upstream for WebGL2, so Firefox,
  Safari and plain-`http://` installs get them too. The player no longer
  checks for a WebGPU adapter.

### Changed

- **VoltViz: rebuilt and lighter scenes.** Upstream rebuilt Tunnel, Circular,
  Cosmic Particles, Cyber Grid Canvas, Fluid Smoke, Disney Drone Show, Cyber
  City and Defqon Mainstage as 3D scenes with their own camera shots, made
  Fractal Orb, Laser Show, Hex Globe, Aurum Leaf and MS Defrag much lighter on
  the GPU, and made kick detection calmer on steady bass and acoustic music.
  Psychedelic Skull is gone; anyone who had it picked gets the first style.

### Fixed

- **Last.fm scrobbling needs no Pro after all.** Last.fm changed its plan:
  scrobbling, now playing and connecting an account keep working with any
  existing API key. Only the other methods need Last.fm Pro. The docs said
  scrobbling needed Pro too; they now list which uses need it.
- **Subsonic getSimilarSongs and the player's artist info** no longer ask
  Last.fm once it has refused the key for want of Pro (`track.getSimilar`,
  `artist.getInfo`), like similar artists, the bio and the Genre Enricher
  since v0.10.7.

### Dependencies

- axios 1.22.0, @anthropic-ai/sdk 1.20.0, ws 8.23.1, sharp 0.35.6.
- eslint 10.16.0, eslint-plugin-sonarjs 4.2.3 and globals 17.15.0
  (development only), and the Trivy action in CI.
- VoltViz's own bundled libraries: three 0.187.0, d3-array 3.2.5, d3-geo
  3.1.2, lucide-react 1.90.0.
- `npm audit` reports 0 vulnerabilities.

## v0.10.7 (2026-12-03)

Last.fm Pro fallback, better ListenBrainz, PORT env var

### Added

- **`PORT` environment variable** ([#134](https://github.com/aroundmyroom/Velvet/issues/134)).
  It overrides `port` in the config file for that run and is never written
  back, so a container platform such as Dokploy can set it, and host
  networking (needed for DLNA and speaker discovery) works when 3000 is taken.
  `VELVET_PORT` does the same and wins when both are set. A value that is not
  a whole number from 1 to 65535 stops Velvet at boot with a clear error.
  *Admin → Settings* then shows the port as set by the environment instead of
  an Edit button, and `POST /api/v1/admin/config/port` answers 409.

### Changed

- **Better similar artists from ListenBrainz.** The default ListenBrainz
  algorithm is now `session_based_days_9000_session_300_contribution_5_threshold_15_limit_50_skip_30`.
  The old default ranked Brian May, David Gilmour and U2 near the top for The
  Beatles; the new one starts with Pink Floyd, The Rolling Stones, Queen and
  David Bowie. A custom algorithm set on the Similar artists page is kept.

### Fixed

- **Last.fm keys without Pro no longer silence similar artists.** Since
  1 December 2026 Last.fm answers every data request with error 33
  (*Pro Required*) unless the key's owner has Last.fm Pro. With Last.fm as the
  similar-artists source, Velvet now sees that, answers from ListenBrainz
  instead (Auto-DJ's similar mode keeps working), and says so in red on the
  Similar artists page and in the Test box. It tries Last.fm again after 6 hours
  or when a different key is saved.
- **The Genre Enricher no longer marks every artist as a Last.fm error.**
  Without Pro, a run checks the key once, then fills MusicBrainz and Discogs
  and leaves the Last.fm column queued. The Genre Enricher page shows why.
- **Artist pages stop asking Last.fm for a biography** once Last.fm has refused
  the key; TheAudioDB still supplies one when it has it.

## v0.10.6 (2026-11-27)

Sendspin spec update and dependency updates

### Changed

- **Pairing with a six-digit code now warns you first.** The Sendspin spec
  (20 November 2026) requires a server to tell you to start pairing on the
  speaker itself before reading the code, and not to trust a code the speaker
  shows without that step: another server on the network could make the
  speaker show its own code. The pairing box and `docs/rooms.md` now say so,
  in all 12 languages.

### Checked

- Velvet Rooms against the latest Sendspin spec and reference clients
  (27 November 2026): every conformance scenario the aiosendspin client can
  run passes (14 of 15; it has no Opus), and against the sendspin-js client
  Opus now passes too. Velvet already met the rules the reference server
  adopted since 12 November: 64-byte names, 255-byte metadata, 43-character
  group IDs, streams only during `playback`, and `server/pair-init` only
  after `client/pair-init`.

### Dependencies

- music-metadata 12.3.5 → 12.8.5, @anthropic-ai/sdk 1.8.0 → 1.14.0,
  ws 8.22.2 → 8.23.0, fast-xml-parser 5.12.0 → 5.12.1, eslint 10.14.0 →
  10.15.0 (dev). In CI: actions/setup-python 6 → 7 and a newer
  aquasecurity/trivy-action. Merges Dependabot PRs #126–#129 and #131–#133.
  The newer patch releases of music-metadata and the SDK came in when the
  lockfile was rebuilt; music-metadata 12.8.1 broke tag writing and
  time-seek in CI, 12.8.5 passes.

### Fixed

- Lint failed on `main` since v0.10.5 (a regular expression in the similar
  artists settings).

## v0.10.5 (2026-11-26)

Similar artists without Last.fm

### Added

- **Similar artists without Last.fm.** From 1 December 2026 a Last.fm API
  key only works while its owner has Last.fm Pro, and Velvet used Last.fm
  for every similar-artist list. Under **Admin panel → Similar artists** the
  admin now picks one source: **ListenBrainz** (the default, no account
  needed, up to 100 similar artists with a score), **TIDAL** (a free
  developer app, rank order only), **Last.fm** (as before, needs Pro) or
  **Off**. ListenBrainz works with MusicBrainz artist IDs: Velvet takes them
  from files matched by AcoustID or the MusicBrainz text search, else does
  one MusicBrainz name search per artist (one request per second, exact name
  only, stored for 90 days). Because results carry MusicBrainz IDs, they now
  match library artists by ID as well as by name. An ID only names a library
  artist when it is on at least 3 of that artist's files and on at least half
  of its files that carry an ID, because AcoustID gets some files wrong (two
  Britney Spears files carrying The Beatles' ID put her after Chic). A **Test** box shows the
  top 25 with score and whether each artist is in the library, and **Clear
  stored answers** empties the store. `docs/similar-artists.md` compares the
  sources, including the ones we looked at and rejected (Deezer, Spotify,
  Apple Music, TasteDive, music-map), and explains setup, matching, caching
  and troubleshooting.
- **Stored similar-artist answers.** Answers are kept in the database (new
  table `similar_cache`) for 30 days, empty answers for 7 days and artist
  IDs for 90 days, with the 6-hour memory layer on top. When the source
  fails, the older stored answer is used, so a restart or an outage does not
  empty Auto-DJ.

### Changed

- **Similar-artist features follow the chosen source.** Auto-DJ's Similar
  Artists switch, the similar-artist chips on artist pages and in Playing
  Now, the Home shelves *Because you listened to* and the AI DJ's "artists
  like" requests now work whenever the chosen source is ready, instead of
  only with a Last.fm key. `GET /api/v1/lastfm/status` carries the new
  `similarArtists` flag. The Last.fm artist bio still needs a Last.fm key.
  Every similar-artists answer names its source, and the browser console
  shows it (`[Auto-DJ] ListenBrainz similar to …`) instead of always saying
  Last.fm.
- **Subsonic top tracks.** `getTopSongs` blends Velvet's play counts with
  ListenBrainz's most played recordings of the artist (with a ListenBrainz
  token: the one on the Similar artists page, else a user's scrobbling
  token), or with Last.fm's top tracks when Last.fm is the source.
- Still on Last.fm, and so needing Pro from 1 December 2026: scrobbling to
  Last.fm, the artist bio, the Genre Enricher's Last.fm source and the last
  fallback of Subsonic `getSimilarSongs`.
- **Upgrade note.** Existing installs start on ListenBrainz, because that is
  the default source. Choose Last.fm under **Admin panel → Similar artists**
  to keep the old behaviour while your key still works.
- **The queue bin empties the queue in one click.** It used to keep the
  playing song, which then took two more clicks to remove. Now it clears the
  whole queue and stops playback. The undo button next to the bin brings the
  queue back and continues where it was. In a room the current song still
  stays, because the room's queue is shared.

### Fixed

- **Removing the last song from the queue took two clicks.** After the first
  click the queue was empty, but the panel drew the removed song back.

## v0.10.4 (2026-11-23)

multi-scrobbler support

### Added

- **multi-scrobbler.** Velvet can send your plays to a self-hosted
  multi-scrobbler server, which forwards them to the services set up there:
  ListenBrainz, Maloja, Koito, Libre.fm, teal.fm, Rocksky, Last.fm and more.
  Velvet posts to its ListenBrainz endpoint source: *playing now* when a song
  starts, the listen after 30 seconds. The admin enters the URL and a server
  token under **Admin panel → multi-scrobbler**, with a **Test connection**
  button that checks reachability, health and the endpoint source. Each user
  switches it on in the player's **multi-scrobbler** page and can enter a
  personal token, so their plays go to their own accounts; the page shows
  whether the last play was accepted. Subsonic apps forward plays and
  now-playing with a separate **Forward to multi-scrobbler** switch, and
  Velvet Rooms send too. Useful now that a Last.fm API key needs Last.fm Pro
  from 1 December 2026: every other service keeps working without it.
  `docs/multi-scrobbler.md` is a full setup guide: config folder rights,
  Docker compose, endpoint source, clients, connecting Velvet, checking that
  it works and common setup problems.

### Changed

- **Richer ListenBrainz listens.** Listens now also carry the Velvet
  version, duration, track number, album artist and the MusicBrainz
  recording ID when the file has one, so ListenBrainz links them to the
  right recording more often. Subsonic plays sent to ListenBrainz carry them
  too.

## v0.10.3 (2026-11-17)

Lyrics and Visualizer in Playing Now, plus two fixes

### Added

- **Playing Now: Lyrics and Visualizer.** Two buttons under the cover open a
  panel with synced lyrics or Velvet's visualizer (Milkdrop, Spectrum,
  AudioMotion, VoltViz). Nothing shows until you press one; the panel closes
  when you leave Playing Now. Both can go full screen, which stays on across
  song changes. See `docs/playing-now.md`.

### Fixed

- **CD singles showed a record instead of a CD.** Folders marked `_CDM_`
  (with underscores) or `CDM-1995` were missed, so a CD single inside a
  12-inch folder got vinyl. CDM and CDS now count however they are written,
  in the folder name or the album tag, and win over a 12-inch folder, a mix
  word in the folder name and the 30-minute rule. The word "vinyl" inside an
  artist name no longer counts as a vinyl rip; `VinylRip`, `[Vinyl]` and
  `Vinyl FLAC` still do.
- **VU meters stayed still after a reload while Sonos played.** The browser
  mirrors the song silently to feed the meters. After a reload the cast was
  restored before the audio chain existed, so the mirror was muted at the
  source and the meters got silence until you switched to web playback and
  back. The mute now moves to the right place when the chain is built, and
  the first click or key press builds the chain if it is still missing.

## v0.10.2 (2026-11-17)

Home vibe, a new play button and a record behind the cover

### Changed

- **Home: Keep the vibe going.** Under the greeting, four album covers lie
  fanned out next to "More like *song*" for the song you are playing (or the
  last one you played), with its artist and similar artists. With Auto-DJ off,
  one round play button starts Auto-DJ from there; with Auto-DJ on, the block
  says so with a pulsing dot. It follows the theme, the album-colour accent
  and the active skin.
- **Home shelves show covers first.** Larger covers with rounded corners and a
  soft shadow; hovering lifts the cover and shows a round play button with the
  same glow as the player's play button. Each shelf shows exactly one full row.
  Shortcuts keeps its current look.
- **A new play button.** The play/pause button is now a knob in a thin ring.
  While music plays the ring lights up in the accent colour with a soft glow,
  and each new song sends one ring pulse outward. Skins can colour the knob
  with `--play-bg` and `--play-fg`; the goud skin now has a gold knob.
- **Playing Now: a record behind the cover.** A vinyl record, a CD or a
  cassette slides out from behind the cover and turns while music plays, with
  the cover as its label; on pause it slides back in. In Auto, Velvet picks
  per song: mixes and radio recordings get a tape, vinyl rips, 12-inch folders
  and songs from before 1988 get vinyl, CD folders and newer songs get a CD.
  Choose Auto, Vinyl, CD, Tape or Cover only under User Settings → Playing
  Now, or click the cover to step through them; the choice is remembered and
  follows you to other browsers. Live radio, podcasts and audiobooks keep the
  plain cover. See `docs/playing-now.md`.

## v0.10.1 (2026-11-17)

Skins, and an Auto-DJ that keeps collaborations apart

### Added

- **Skins.** A skin is one `skin.css` in its own folder that restyles the web
  player, usually by setting Velvet's colour variables. Put your own in
  `save/skins/<name>/`; it shows up without a restart, and updates never touch
  it. Users pick a skin under User Settings → Skin, which follows them to other
  browsers. Admins set the default under Settings → User Interface → Default
  Skin (config `skin`, `POST /api/v1/admin/config/skin`). Velvet ships one
  example, **goud** (black and gold). See `docs/skins.md`.

### Changed

- **Pair a Device** mentions Home Assistant, which pairs the same way.

### Fixed

- **Auto-DJ repeated an artist through collaborations.** A credit such as
  "Marco Borsato, Armin van Buuren, Davina Michelle" counted as a different
  artist from "Armin van Buuren", so the same artist could come back three times
  in a row. Comma- and semicolon-separated credits are now split, the server
  cooldown matches artists inside collaborations, the similar-artist lookup
  falls back to the main artist when a full credit has too few matches, and the
  pool widens past the similar-artist filter before it lets a recent artist
  back in.

## v0.10.0 (2026-11-15)

Blueprint: reviewed code, hardened security, accurate docs

Two independent code reviews of the whole codebase, every finding fixed, and
checks in the test suite that stop the same kind of problem from coming back.
Before updating, read the upgrade notes in `releases/v0.10.0.md`.

### Added

- **Architecture guards in the test suite.** `npm test` (and so CI) now fails
  when a route is missing from `docs/API.md` or documented but gone, a route
  is registered twice, a function is copy-pasted across files, an export is
  unused, code outside `src/db` touches the database directly, an i18n key is
  missing, a page has inline script handlers, a file is sent without a path
  check, or new hardcoded English appears. See
  `docs/dev/architecture-guards.md`.
- **One Auto-DJ for every client.** New `POST /api/v1/autodj/next` picks the
  next song with the server engine rooms and Subsonic radio use. The TV app
  and Server Remote now use it instead of their own copies.
- **TV app scrobbles** to Last.fm and ListenBrainz; the mobile app sends
  ListenBrainz "playing now".
- **Clean shutdown.** On stop or restart, rooms stop first, then the web
  server, then the database is closed.

### Changed

- **Sonos needs cast permission.** Controlling or casting to Sonos speakers now
  needs admin or the "cast to server speaker" permission, like the server
  speaker; the player hides Sonos for other users.
- **YouTube, recordings and excluded folders** are no longer indexed by a full
  scan (a YouTube folder inside a music folder is still part of that folder).
- **YouTube download list** shows only your own downloads (admins see all).
- **DLNA** only serves and searches folders that have DLNA switched on; the
  unused `dlna.browse` setting is gone.
- **Documentation** checked line by line against the code: `docs/API.md`
  matches every route, finished plans moved to `docs/dev/history/`, and
  `tags.md` / `tageditor.md` are now `album-version-tags.md` /
  `tag-workshop.md`.

### Removed

- Unused code: the old artist page, artist album grid, the split-flap lyric
  board, 19 unused database helpers, and the scanner `get-file` /
  `counting-update` routes with the admin "Counting…" badge.
- More unused parts: the Remote Proxy Network (RPN) and DDNS leftovers (admin
  page, `rpn` config section, kill list), the old Discord-webhook admin page
  (Discord stays under Custom Webhooks), the old `/login` page (now redirects
  to `/`), the Electron start-up branch, and the routes
  `POST /api/v1/admin/users/lastfm`, `GET /api/v1/admin/rg/tool`,
  `GET /api/v1/tagworkshop/text-search/status`, `POST /api/v1/artists/fetch-info`
  and `POST /api/v1/lastfm/test-login`, which nothing used.
- The empty `audio_features` table and `GET /api/v1/db/audio-features/:hash`
  (nothing ever filled them), the Sonos "sleep after pause" setting that
  nothing used, and about 300 unused exports and helpers.
- **Federation.** The old Syncthing-based library sharing between Velvet
  servers never worked and is gone: the admin page, its API
  (`/api/v1/federation/*`, `/api/v1/syncthing-proxy/*`,
  `/api/v1/admin/federation/enable`), the bundled Syncthing binaries (84 MB)
  and the `federation` and `storage.syncConfigDirectory` config options. An
  old config that still has them starts as before; they are ignored.

### Security

- **Users limited to a sub-folder** can no longer reach the rest of the library:
  `..` in a path cannot leave their folder, and every library list (search,
  recent, rated, albums, artists, random songs, Auto-DJ, rooms) is limited on
  the server, not only in the player.
- **Logins can be revoked.** Changing a password signs out every other
  session; admins can "Log out everywhere" for a user. Passwords are stored
  with a much stronger hash (upgraded on the next login).
- **Sonos stream links and the jukebox** carry a narrow, expiring token that
  only opens that file or the jukebox, instead of a full login.
- **No server crash** from a radio station that redirects oddly; outgoing
  requests have size and time limits; YouTube downloads refuse private
  network addresses; pairing and passkey requests are rate-limited; the
  server-speaker gain is capped; an open redirect is closed.
- **Backups and exports** are written owner-only, and a failed backup is
  reported instead of silently succeeding.
- **Server Speaker.** Casting to the server speaker resolved the path without
  checks, so a crafted path could reach files outside the music folders, and
  no route checked the cast permission. Paths now go through the user's own
  folders, every route checks permission, and the diagnostic routes are
  admin-only.
- **Folder download.** Downloading a folder zipped the whole library root
  instead of the chosen folder, so a user limited to one subfolder got the
  entire parent library. It now zips only that folder, with a size limit.
- **Saved user config.** The login check wrote per-request fields into the
  live config, which were then saved to `default.json`; a user whose folders
  were narrowed could keep seeing the old parent folder. Fixed, and the leaked
  keys are removed on the next start.
- **Outgoing requests.** Artist image downloads check every redirect against
  private addresses and cap size and time; the Subsonic request log no longer
  writes passwords, tokens or API keys; radio recording redirects are checked
  the same way.

### Fixed

- **Scanning no longer holds the database:** ratings, play counts and
  playlists saved during a scan are kept, even when the scan is stopped.
- **Songs played before they were scanned** get their full tags on the next
  scan.
- **Config saves** can no longer overwrite each other or leave a broken file.
- **AAC transcoding** works again, and transcoding stops when the listener
  disconnects.
- **AcoustID with a wrong key** stops once instead of restarting forever;
  **ReplayGain "reset failed"** never removes songs from the library;
  the **Duplicate Workshop** runs in the background and can be cancelled.
- **Player:** Auto-DJ never plays audiobooks; the visualizer starts once;
  crossfade no longer leaves old players behind; a password change keeps you
  signed in; logging out signs out other tabs; passkey sign-in loads your
  settings; queue selection follows the songs; a page refresh never cuts the
  saved queue; radio recordings belong to the tab that started them; the
  Listening History view is reachable again.
- **Last.fm and ListenBrainz badges** show the real scrobble result.
- **Mobile app, TV app, Server Remote and shared links** are translated.
- **Paired phones** keep playing and showing covers without a browser cookie.
- **Audiobook speed button** opens its menu again (it crashed).
- **Custom artist placeholder:** an uploaded image is now the one shown.
- **Artist search** only shows artists from your own folders.
- **Pairing codes** can be typed with the space and in any case.
- **Importing a migration** no longer leaves the database closed.
- **Subsonic:** `createBookmark` works, and last-played from Subsonic clients
  is stored in milliseconds like everywhere else (old values are converted
  once).
- **Smart playlist save** without songs answers 400 instead of crashing.
- **Random songs** respects the duration window for a single pick too.
- **Admins** always see the server speaker when it is enabled.
- **TV app** rejects an expired login instead of accepting it.
- **Sonos titles** keep emoji.
- **Translations.** About 400 texts in the player and the admin pages were
  still English in every language; they now follow the chosen language.
  Switching language also redraws Playing Now, Sonos radio and every other
  page, and Files keeps its folder.
- **Pinned start page.** Only pages that can be pinned open on start; an old
  pin to a page that cannot be pinned opens Home.
- **Locked admin API** now also blocks the orphaned-folder purge.
- **Expired share links** say "This link has expired" instead of "not found".
- **Mobile app quality setting** works: a lower quality now transcodes, and
  seeking and the remaining time work on transcoded songs.
- **Pages blocked by the security policy:** broken cover images on shared
  playlists and in the mobile app, and the download button on shared
  playlists, work again (no inline scripts any more).
- **/server-remote** explains that Server Audio is off instead of showing a
  page that cannot work.
- **Rooms:** a room command that is refused no longer makes you the room's
  listener.
- **Sonos test play** is for admins only.
- **Search after changing an album version** finds the new version name.
- **Playlists (.m3u)** in File Explorer are checked against the library root,
  so a playlist that links to another folder of the same library opens.
- **Album-art recompression** no longer logs an error for every non-image file.
- **A resumed scan that crashes** no longer leaves a stuck entry in the scan
  progress.
- **ReplayGain "undo reset"** keeps its backup when analysis starts on its own
  after a scan.
- **Public sites such as f-droid.org** are no longer blocked as "private" by
  the outgoing-request check; the check now also closes a DNS-rebinding gap.
- **Cover art in tags:** radio recordings, YouTube downloads, Discogs covers,
  the Tag Workshop and the admin tag editor share one way to write tags and
  covers. Opus/Ogg files now get and keep their cover.
- **Album-art suggestions** run in small steps, so other background work no
  longer waits minutes behind them.
- **AI DJ** learns new genres right after a scan.
- **AcoustID:** new admin button to retry files that were not found.
- **Timers** for telemetry, weekly backup and smart playlists no longer start
  again after a restart from the admin page; custom webhooks time out after
  10 seconds.
- **Transcoded streams** always send their Content-Type.
- **Regular users can set their own Subsonic password and scrobble switches.**
  The player's Subsonic page called admin-only routes, so it only worked for
  admins. New `POST /api/v1/user/subsonic-password` and
  `/api/v1/user/subsonic-scrobble` act on the signed-in user only.
- **Auto-DJ with several child folders.** Picking two sub-folders of one
  library (or a sub-folder plus another library) now plays from exactly those
  folders, in the web player, smart playlists and rooms
  (`includeFilepathPrefixes`).
- **Podcasts resume where you left off.** The player saves the position every
  15 seconds and on pause, and continues from it next time; finished episodes
  stay marked as played.
- **Radio recordings survive a page reload.** The record button and timer come
  back for a recording that is still running. Recordings and YouTube downloads
  in a child folder now play from the right path.
- **Sleep timer "end of song"** no longer lets crossfade or gapless start the
  next song, and also works while controlling a room or a cast.
- **Media keys** play and pause the room you control, not only the browser.
- **Logging out** reloads the page, so nothing of the previous user stays
  in memory.
- **Repeat-one in a room** counts each play in Wrapped, and handing a song to a
  room at 0:00 no longer counts it twice.
- **DLNA** serves folders whose names contain `( ) ! *` and spaces correctly,
  including time-seek.
- **Server restart from the admin page** no longer fails on the LAN HTTP port
  (`EADDRINUSE`).
- **Deleting a user** now removes all their data (playlists, settings,
  history, podcasts, radio, Subsonic keys, passkeys), so a new user with the
  same name starts clean.
- **Background workers** (ReplayGain, BPM, genre, tag workshop, AcoustID,
  MusicBrainz) share one controller: they pause during a scan instead of
  fighting for the database, really stop when asked, and all MusicBrainz
  lookups together stay within one request per second. See
  `workerAutostart` in `docs/json_config.md`.
- **Duplicate Workshop:** recordings with the same tags but different lengths
  are no longer reported as duplicates (the duration was missing from the
  audio fingerprint).
- **Mobile and TV apps** now record Wrapped statistics; the TV app also
  counts plays.
- **Server Speaker for non-admins.** Users with the cast permission can now
  see and use the Server Speaker output; it used to be probed through an
  admin-only route.
- **Plays of unscanned files.** Playing a file the scanner had not indexed yet
  never recorded the play. It is now indexed on the spot.
- **Artist index.** With one folder in "children only" mode, artists from all
  other folders disappeared from the Artists page. Run an artist rebuild once
  after updating.
- **Jukebox remote, Server Remote and QR pages** work again; they were broken
  or blocked by the browser's security policy.
- **Playlists.** "New playlist" and "Save queue" no longer run twice; "Add
  all" on For You works again; adding several songs reports failures.
- **Webhooks** now has a sidebar entry when the admin enables Discord or
  custom webhooks.
- **Player.** Keyboard volume and shuffle behave like the buttons (also in
  rooms and while casting); picking a Deezer cover no longer restarts the
  song; songs reached by crossfade or gapless get the same history and Auto-DJ
  handling; the seek bubble shows the right time in rooms; Now Playing shows
  the same albums as the artist page.
- **Similar songs** treat keys 12 and 1 as neighbours and recognise all key
  spellings.
- **Album grouping.** "Backfill folder metadata" no longer splits folder
  albums; album ids are recomputed once on the next start.
- **DLNA search** with criteria failed every time; it works again.
- **Admin.** The "Max concurrent scans" Edit button did nothing; it opens its
  dialog again.
- **Sonos.** A seek timeout now answers correctly instead of erroring; all
  Sonos requests share one client with a response size limit and a strict
  local-network check.
- Under the hood: many copied helpers were merged into shared modules (folder
  and child-folder lookup, album-art thumbnails and file names, file hashing,
  Camelot keys, artist credits, lyrics cache, Discogs headers, ReplayGain,
  Sonos requests) so they can no longer drift apart.
- The waveform stood still while a Velvet Room played: its played part was
  coloured from the browser's own (paused) audio. It now follows the room's
  position, like the progress ball and the time.
- **A play counted twice.** The play count went up when a song started and
  again when it was scrobbled to Last.fm (after 30 seconds), in the web
  player, the mobile player and rooms. It now goes up once per play, at the
  start; the scrobble no longer touches it. Play counts recorded before this
  fix stay as they are.
- **Velvet Rooms now scrobble, count plays and keep statistics.** Music
  playing in a room was never scrobbled to Last.fm or ListenBrainz, did not
  raise play counts, reached no Discord or custom webhook and was missing from
  Wrapped and the history — the browser is only a remote then, and all of that
  used to run from the browser's own playback. The room now does it on the
  server, with the same timing and the same switches and personal settings as
  the web player: play count and Wrapped play at the start, ListenBrainz
  *playing now*, the scrobbles and webhooks after 30 seconds, and skip, pause,
  stop and played-to-the-end in the statistics. It works without a browser
  open (Home Assistant, a speaker's own buttons) and counts for the user who
  last controlled the room. The *Playing now* scrobble badges follow the room
  and turn green once it scrobbled. Handing a song to a room or taking it back
  does not count it twice. The web player's routes and the rooms share one
  implementation. (`docs/rooms.md`, `docs/API/rooms.md`.)

## v0.9.3 (2026-11-13)

VoltViz, Music Assistant brain, rooms like the web player

### Added

- **VoltViz visualizer.** The full-screen visualizer gets a fifth mode,
  VoltViz, with more than 40 modern styles: shader scenes, particle fields,
  oscilloscopes, spectrum displays and more. Pick a style with the previous/next
  buttons or the style list in the visualizer bar; your choice is remembered.
  Styles that need WebGPU only appear in browsers that support it. For
  analysed tracks the song's BPM is handed to VoltViz on every track change.
  VoltViz loads only the first time you select it, so opening
  the player is as fast as before; if your browser or GPU cannot run it, you
  get a message and the visualizer returns to the previous mode. Credits:
  VoltViz by Sander de Wildt (MIT). (`docs/visualizer.md`.)
- **Music Assistant radio picked by Velvet's Auto-DJ.** Subsonic
  `getSimilarSongs`/`getSimilarSongs2` — what Music Assistant's radio and
  "Don't stop the music" ask for — now answer with a chain chosen by the
  Auto-DJ on the server: each next track against the one before it (similar
  artists of the current artist, BPM corridor, Camelot key, genre family,
  era, artist cooldown), no seed, no repeats or second versions of a song.
  Works without a Last.fm key too. Before, these returned nothing without a
  Last.fm key and often nothing with one. The scoring is shared code with
  the browser Auto-DJ's candidate pool, and a test runs both scorers side by
  side so they stay identical (`docs/autodj-scoring.md`).
- **Top tracks** (`getTopSongs`) rank an artist's songs by Velvet's own play
  counts, blended with Last.fm's top tracks when a key is set.
- **Smart playlists in Subsonic clients**: listed as read-only playlists and
  evaluated when opened.
- **Loudness for Music Assistant**: every song carries the full OpenSubsonic
  `replayGain` (track and album gain and peak) from Velvet's rsgain / EBU R128
  measurements; Music Assistant uses it as the track loudness.
- **Synced lyrics over Subsonic**: sidecar `.lrc` files, synced lyrics in the
  file's tags and lyrics the web player already fetched are returned as
  synced structured lyrics; `getLyrics` (v1) now answers too.
- **More track detail for Subsonic clients**: BPM, genre list, MusicBrainz
  ids (track, album, artist), real sample rate / bit depth / channels /
  bitrate, artist biography.

### Changed

- Subsonic album lists `newest`, `recent`, `frequent`, `highest`, `byYear`
  and `byGenre` list albums directly (a page of 10 used to hold as few as one
  album, `offset` returned empty pages, `byYear`/`byGenre` were random).
- Auto-DJ (browser and server) treats `04. Clean Bandit Fe. Mabel` as Clean
  Bandit, and `A1. Donna Summer` as Donna Summer, for the artist cooldown.
- Similar-artist lookups resolve Last.fm names to library artists from an
  in-memory index and cache the result, instead of one table scan per name.
- The README is rewritten in plain language and covers Velvet Rooms, the
  Home Assistant integration and the ports Rooms needs.
- *Pair a Device* in the user settings has the same compact layout as
  *Passkeys*.
- The "Playing in *room* · Play in this browser" banner sits above the
  player's control row, in line with the queue button.

### Fixed

- Embedded lyrics over Subsonic came back as `[object Object]` with the
  current tag reader.
- Missing cover art, artist photos and radio logos now show the placeholder
  again instead of a broken image. The fallbacks were inline `onerror`
  handlers, which the page's security policy blocks; the browser console
  filled up with CSP errors.
- The On/Off and delete buttons of scheduled radio recordings did nothing,
  for the same reason.
- With Velvet Rooms switched off, the player no longer gets a 404 from
  `GET /api/v1/rooms`: the list answers `enabled: false` (or `allowed: false`
  for a user without the Cast permission). Other room calls answer `409
  rooms_disabled`. The Home Assistant integration understands both the new
  and the old answers.
- A Sendspin speaker that dropped off (a PC going to sleep, Wi-Fi losing the
  connection or the discovery messages) could stay on "Waiting for server"
  for minutes or for good. Velvet now calls trusted speakers back every 30
  seconds at their last address, unless they left for another server or were
  disconnected or unpaired on purpose; the wait between retries is capped at
  30 seconds instead of 5 minutes. Disconnects and the reconnect decision
  are now in the log.
- **A Sonos in a Velvet Room now stays in sync by itself.** How long a Sonos
  buffers before it plays varies (after a Velvet restart, on a busy server or
  on Wi-Fi), so a fixed delay was off by a different amount each time. Velvet
  now measures where the Sonos is in the stream (the moment its position
  counter ticks over), sets the lead from that, and keeps checking: every 5
  seconds for the first three minutes, when a Sonos shrinks its start-up
  buffer in jumps, then every 30 seconds, also across song changes (where a
  Sonos restarts its counter). At a song change Velvet carries
  the measurement over instead of correcting (a Sonos restarts its counter a
  few hundredths of a second off from the title change), so one fine-tune
  value fits every song. The old *Delay* setting (0–5000 ms) is replaced by a **fine-tune**
  (−1000 to +1000 ms, default 0) for the Sonos's own sound delay, with a box
  to type the milliseconds and a hint (still late → higher, still early →
  lower); the measured lead is shown next to it. API: `trimMs` replaces
  `delayMs`, rooms show `leadMs`. Existing delay values are not carried over.
- The VU meters and every visualizer stood still while a Velvet Room played:
  the browser is only a remote then, so its analysers got no audio. The
  player now plays the room's song silently in the background, at the room's
  position, just to feed the meters and visualizers (as it already did for
  Sonos). Line-in rooms stay without visualization.
- **Auto-DJ in a Velvet Room now runs on the server.** It used to be the
  browser that added the next song, and only while its tab was visible, so a
  room in the background or started from Home Assistant played its last song
  and stopped. A room now has its own Auto-DJ: when its last song starts,
  Velvet picks the next one with the same scoring as the browser and the
  switched-on user's Auto-DJ settings and folders, and adds it. Switching
  Auto-DJ in the player while a room is the output switches the room; the
  setting is kept with the room. It picks exactly like the web player: the
  same pool and scoring, all Auto-DJ settings (similar artists, collections,
  rating, length, keyword and genre filters, BPM) and the same DJ state
  (artist cooldown, BPM/year/genre history), handed over from the player and
  back; its picks carry the *Auto DJ* tag in the queue. New `GET`/`PUT
  /api/v1/rooms/:id/autodj`; rooms show `autoDj`, queue entries `dj`. A hidden tab also keeps updating the room's state (every
  10 seconds).
- A Sonos following a room kept the cover of the song that was playing when
  it joined. Its cover address now always answers with the cover of the
  song playing now (the stream itself cannot change it without a gap).
- Switching from a Velvet Room to a Sonos or to the server speaker started
  the song paused at the beginning, so there was no sound. The room's
  position and playing state are now handed over.

## v0.9.2 (2026-11-12)

Equalizer per room and a Home Assistant integration

### Added

- **Equalizer per room.** The player's EQ panel now controls the room when a
  Velvet Room is the output: same bands, presets and on/off, one EQ per room,
  stored on the server so it survives restarts and applies whichever browser
  or speaker plays the room. Changes are heard within about a second without
  interrupting the song; Sonos followers hear it too. Boosts are given
  headroom and a safety limiter, so a room never clips; off or flat leaves
  the audio untouched. The browser's own EQ is unchanged and applies again
  after *Play in this browser*. A line-in is not equalised. New endpoints
  `GET`/`PUT /api/v1/rooms/:id/eq`; the room state carries `eq`.
- **Home Assistant integration.** Every Velvet Room becomes a Home Assistant
  media player: play/pause, next/previous, seek, volume, mute, shuffle,
  repeat, now playing with artwork, and the room's speakers as attributes.
  The Velvet library (artists, albums, playlists, smart playlists, recently
  added) appears in Home Assistant's media browser and plays straight into a
  room, with enqueue modes play/next/add/replace; Assist voice works ("play
  *album* in the kitchen"). Setup needs no password: Home Assistant shows a
  code and you approve it in Velvet under *Pair a Device*. The integration
  lives in this repository (`custom_components/velvet/`) and installs through
  HACS as a custom repository; its version follows Velvet's. Requires Home
  Assistant 2026.2 or newer. (`docs/home-assistant.md`.)

## v0.9.1 (2026-11-12)

Velvet Rooms: streams with any ffmpeg build

### Fixed

- **Velvet Rooms played nothing with some ffmpeg builds.** ffmpeg versions
  before 7.1 read 5 MB of a raw audio pipe before they produce any output —
  more than ten seconds of a live room stream, further ahead than Velvet ever
  sends — so a room stayed silent. Velvet's own ffmpeg download was not
  affected; an older ffmpeg (for example a static build supplied by a
  packaging tool) was. The room encoder and the Sonos follower stream now tell
  ffmpeg not to probe the pipe, the way line-in already did.

## v0.9.0 (2026-11-12)

Velvet Rooms: multi-room playback on Sendspin speakers

### Added

- **Velvet Rooms.** Velvet implements the Sendspin protocol (version 1) and
  acts as a Sendspin server: it plays your library on speakers around the
  house, sample-accurately in sync. Works with Sendspin speakers such as the
  Home Assistant Voice Preview Edition, the Home Assistant Connect AUX-2 and
  other ESPHome speakers with the Sendspin media player, the reference players
  `sendspin-cpp-cli` and `sendspin-python-cli`, and Sendspin for Windows. Off
  by default. (`docs/rooms.md`.)
- **Discovery both ways.** Velvet advertises itself as `_sendspin-server._tcp`
  and finds speakers that advertise `_sendspin._tcp` over mDNS (IPv4 and IPv6;
  own codec, no new dependency), and connects to them; speakers and apps can
  also connect to Velvet on TCP 8927 (`ws://host:8927/sendspin`). Speakers
  on Wi-Fi, where access points often drop multicast, can be added by IP
  address in the admin page (remembered until forgotten), and a speaker whose
  address record never arrives is dialed at the address its announcement
  came from.
- **Encryption, allow and pair.** Every connection is encrypted (Noise
  KKpsk2), paired or not. A new speaker plays nothing until the admin
  **allows** it (encrypted, not authenticated) or **pairs** it (encrypted and
  authenticated): with a six-digit code the speaker shows or reads out, an
  eight-digit code printed on the device, or a pairing token (Sendspin for
  Windows: *Show Pairing Token*). A token for a speaker that is offline is
  kept and used on its next connection (24 h). Wrong codes back off; the
  speaker's own messages are shown as plain text. A speaker that was reset
  shows *Not recognised* — Velvet never falls back silently to unpaired play.
  Revoke, unpair, rename, connect (take a speaker back from another server)
  and forget per speaker; idle speakers are released for other servers.
- **Rooms with a queue on the server.** Every speaker starts as a room of its
  own; combine speakers into one room, move them, rename or split a room
  without interrupting the others. Once a room plays, the queue lives on the
  server: close the browser and the room plays on. Rooms, queues and what each
  room last played survive a restart.
- **Playback.** One decode per room, sent to every speaker in the format it
  prefers — FLAC, PCM up to 24-bit, or Opus (only to a speaker that lists it).
  Tracks join without gaps. Seek, jump to a song, play next, add, remove,
  move and reorder never interrupt the song that plays. A speaker that joins a
  playing room starts in sync at the current position. ReplayGain is applied
  on the server, capped so a room never clips; the player's Loudness
  Normalisation settings go along.
- **Volume and speaker buttons.** Group volume and mute keep the speakers'
  balance; one speaker can be set on its own. Play/pause, stop, next,
  previous, volume, mute, repeat and shuffle on the speaker control the room;
  *play* on an idle room resumes what it last played. A switch button cycles
  through the rooms that play.
- **Now playing on the speaker.** Title, artist, album artist, album, year,
  track number, position and duration; the album art from Velvet's art cache
  scaled to what the display asks for (never cropped); a colour palette from
  the artwork, checked for readable contrast.
- **Lights and visualizers.** Devices with the Sendspin visualizer role (light
  rings, LED strips, displays) get `loudness`, `spectrum`, `f_peak`, `peak`
  and `beat` at their own frame rate (up to 60/s), stamped on the music's
  clock. Beats follow a live beat tracker, guided by Velvet's BPM analysis
  when the song has one.
- **Line-in.** Sendspin source devices (turntable preamp, AUX input,
  Bluetooth receiver) play in any room, in sync. A source needs its own
  explicit approval (*Allow as source*), separate from playback; a device
  whose unpaired access is off (a microphone) must be paired first. Optional
  auto-switch when the device reports a signal (off by default). The device's
  clock drift is corrected by resampling, never by cutting the audio.
- **Sonos speakers follow a room.** A Sonos in a room gets the room's audio
  as a live MP3 radio stream, sent early by an adjustable delay (0–5000 ms,
  default 2000 ms) to line up with its own buffer. One stream across track
  changes, seek and pause; room volume and mute include it.
- **Auto-DJ in a room.** When the room starts its last song, the browser
  picks the next one with all Auto-DJ settings and adds it; two open tabs
  never add twice.
- **Admin → Velvet Rooms.** On/off, server name, port and server ID without
  a Velvet restart; the speaker list with manufacturer, model, software
  version, state and room; pairing dialogs; the room editor, line-in sources
  and Sonos followers.
- **Player.** The output picker gets a *Velvet Rooms* section. Picking a room
  hands the browser's queue over (song, position, playing or paused) and turns
  the player bar and queue panel into a remote: every queue action — drag,
  remove, clear, shuffle queue, Flow and Undo — goes to the room, and changes
  made elsewhere show up within a second or two. *Play in this browser* takes
  it back at the same song and position. Users with the Cast permission edit
  rooms from the picker (pencil) and start line-in there.
- **Backup.** Backups include `save/sendspin/`: the server key and the
  pairings (always both or neither), rooms and known speakers. Losing the
  server key means pairing every speaker again; restoring a backup brings key
  and pairings back together. (`docs/backup.md`.)
- **Config `sendspin`**: `enabled`, `name`, `port` (8927), `bind`, `path`,
  `discovery`. (`docs/json_config.md`.)
- **REST:** admin routes under `/api/v1/admin/sendspin/*` (status, settings,
  approve/revoke/rename/forget/connect/unpair, pair-token, pair-code
  start/status/submit/cancel, source, source-auto) and player routes under
  `/api/v1/rooms*` (rooms, state, queue, play, add, jump, remove, move,
  reorder, transport, seek, volume, mute, repeat, shuffle, line-in, Sonos
  followers). Queue edits take a `queueVersion` and answer `409
  queue_changed` when the queue changed meanwhile. Pairing routes are
  rate-limited; pairing tokens are never logged or echoed.
  (`docs/API.md`, `docs/API/rooms.md`.)
- **Docker:** discovery needs `network_mode: host`; without it, publish port
  8927 and point speakers at the server by address. (`docs/docker.md`.)

### Security

- **Network input from speakers is validated before it is trusted.** Every
  message from a peer is reduced to the exact shape the protocol allows, text
  is cleaned and never coerced, and nothing a peer sends can escape its
  connection handler — a malformed message closes that connection, nothing
  more.
- **Trust boundaries.** Only paired or allowed speakers get a room or a
  stream. Revoke or unpair detaches a speaker at once and closes its session;
  a revoke during a re-handshake is applied when it ends. Line-in is never
  implied by playback approval.
- **Per-address caps.** At most 4 unauthenticated connections and 4 untrusted
  speakers per network address, 16 untrusted speakers in all, 5 s to
  introduce itself, and a bounded list of known speakers (trusted ones are
  never evicted) — one host on the LAN cannot exhaust the listener.
- **mDNS address rules.** Discovery ignores IPv4-mapped and -compatible IPv6,
  link-local and off-subnet addresses and off-link queries.
- **Sonos stream.** The stream URL carries a per-session random token, works
  only while that Sonos follows the room, contains no login and answers only
  private LAN peers (not the Velvet host itself).
- **Queue paths** resolve through the user's own folders and stay inside them;
  a room never plays a file the user could not play in the browser.

### Changed

- **Licensing and naming.** The Sendspin specification is used under the
  Community Specification License 1.0: `COMMUNITY-SPEC-LICENSE-1.0.md` and
  `NOTICE.md` in the repository root. Velvet Rooms works with Sendspin
  speakers; it is not affiliated with, endorsed by or certified by the Open
  Home Foundation, and uses no Sendspin logo.
- `README.md` lists Velvet Rooms under *Plays everywhere*.

### Development

- New tests for the protocol, pairing, streaming, rooms, visualizer, line-in,
  Sonos followers and the REST routes, and a conformance-harness adapter that
  runs Velvet against the reference Sendspin clients. The boot-time yt-dlp
  self-update is skipped under `NODE_ENV=test`.

## v0.8.5 (2026-11-10)

Maintenance: dependency updates

### Changed

- Merged the open Dependabot updates (#119–#124): `file-type` 22.3.0,
  `music-metadata` 12.3.5, `m3u8-parser` 7.2.1, `ws` 8.22.2, and the dev
  tooling `eslint` 10.14.0 and `globals` 17.14.0.
- Brought the remaining dependencies up to date: `@anthropic-ai/sdk` 1.8.0
  (AI-assist and AI DJ, checked live), `@simplewebauthn/server` 14.1.0,
  `axios` 1.21.1, `commander` 15.1.0, `fast-xml-parser` 5.12.0 (podcasts,
  Syncthing) and `joi` 18.3.2.
- Node.js: no change needed. Velvet and the Docker image stay on Node 24 LTS
  (`node:24-slim` picks up the latest 24.x on every build); the minimum stays
  22.5 for `node:sqlite`.

`npm outdated` is empty and `npm audit` reports no vulnerabilities.

## v0.8.4 (2026-11-10)

Security: follow-redirects and minimatch updates

### Security

- **follow-redirects 1.16.1 → 1.16.2** (high). Cross-realm `sensitiveHeaders`
  arrays were discarded, so custom sensitive headers could be forwarded on a
  redirect to another host. Velvet reaches it through axios (outbound requests
  for metadata, art and radio) and http-proxy.
- **minimatch 10.2.6 → 11.0.5** (moderate). A crafted glob pattern could drive
  a denial of service through glob-part amplification. Velvet reaches it
  through archiver (zip downloads and backups) and the lint tooling. The fix
  exists only in the 11 line, so it is pinned with an `overrides` entry, like
  `qs`; zip downloads of folders were checked by hand.

`npm audit` reports no vulnerabilities.

## v0.8.3 (2026-11-06)

AI DJ: "geen acapella's" means every acapella

### Fixed

- **A kind of version left out is left out however it is spelled.** *"Geen
  acapella's"* came back with *New Dimension (Accapella Version)*, *Chica
  Cubana (a cappella)* and *Cold Hearted (Percapella)*. The model read the
  request right (`excludeKeywords: ["acapella"]`); Velvet then looked for the
  literal word, and this library spells acapella at least six ways (292
  *acapella*, 178 *a cappella*, 134 *acappella*, 61 *accapella*, 36
  *percapella* …). Exclusions and keyword wishes now go through **version
  words**: each kind of version — acapella, instrumental, karaoke, remix, dub,
  live, radio edit, megamix — with the words a listener uses for it and every
  spelling it has in titles and file names. The pieces are chosen not to catch
  look-alikes: the band *Cappella* stays in, *Alive* is not a live version,
  *YRMX2024* is not a remix. The rule-based reader (no model) recognises the
  families too.

### Added

- **Admin → AI-assist → Version words** (under the house notes). The list is
  editable: add a kind, add spellings, remove what does not fit this library.
  Until the admin saves, the built-in list applies and an update may improve
  it; a saved list is stored as `aiAssist.versionWords` and used as it is —
  never overwritten by an update or by saving the other AI settings. *Back to
  built-in list* removes it. Endpoints `GET/POST /api/v1/admin/ai/version-words`
  and `POST …/version-words/reset`. (`docs/ai-assist.md`, `docs/API.md`,
  `docs/json_config.md`.)

## v0.8.2 (2026-11-05)

Flow the queue

### Added

- **Flow the queue** (queue panel, the wave button left of Shuffle). Auto-DJ
  and the AI DJ mix the songs they pick; this does the same for the songs
  *you* queued — an album, a folder, a playlist, a handful of songs added by
  hand — without changing which songs they are. The playing song stays where
  it is; every song after it is re-ordered so each flows into the next, taking
  off from the playing song's tempo: the DJ's tempo ladder, Camelot key pass
  and artist spacing, songs without a tempo spread through the list. The
  toast reports the largest tempo step and the harmonic transitions and has
  **Undo**. `POST /api/v1/queue/flow` returns a permutation of the input
  indices (songs the server cannot resolve kept at the end); no model call,
  works without AI-assist. (`docs/queue-flow.md`, `docs/API.md`.)

## v0.8.1 (2026-10-28)

AI DJ: a set in phases

### Added

- **A set in phases.** *"Start calm around 100 BPM for 15 minutes, then
  dance and disco from 100 to 120, then 30 minutes of club house a bit
  faster, then 30 minutes of dance, then trance"* used to come back as one
  25-song set from one tempo corridor, without a single trance record: the
  brief had no way to say "first this, then that". It now has `segments`:
  one entry per phase with its own genres or families, tempo range, arc and
  length (minutes or songs); everything else — era, artists, exclusions, the
  listener's marks and format wishes — applies to every phase. Each phase is
  built as its own mixable set whose corridor starts at the tempo the phase
  before it ended on, no song plays in two phases, and the admin cap counts
  the whole set. A phase without a length gets the typical length of the
  phases that have one. The result page lists the phases in playing order
  with what each one got (songs, minutes, BPM range, arc), and the song list
  runs through them in that order. (`docs/ai-dj.md`, `docs/API/ai-queue.md`.)
- **A build between two named tempos arrives.** "From 100 to 120 BPM" now
  starts at 100 and ends at 120: the corridor is at least the asked range, and
  the set is laid out on evenly spaced rungs from the one tempo to the other,
  each rung taking the best-scoring song within half a rung of it. Five
  eight-minute disco mixes over twenty BPM are 100, 105, 110, 115, 120 — the
  steps are what the listener asked for. Before, such a build stopped
  wherever the +14% corridor ran out (100 → 113) and the next phase opened
  with a 10 BPM jump.

### Fixed

- The gap filler refused to repair a wide tempo hole in the ladder (101 →
  113) when removing a song elsewhere would open a 3 BPM gap. It now judges a
  swap by the ladder it leaves behind, with the newcomer in place, and takes
  any swap that shrinks the worst gap.
- The key and artist passes could turn a build back on itself at the end
  (… 129, 132, 130, 128) because they only checked the size of a step, not
  its direction. A build climbs and a cooldown falls through those passes;
  a wobble of half a step is allowed.

## v0.8.0 (2026-10-28)

AI DJ and AI-assist: a set from a sentence

### Added

- **AI DJ for listeners** (`Now Playing → AI DJ`, off by default; Admin →
  AI-assist → *AI DJ for listeners*, and per user on the Users page). The
  listener writes what they want to hear — *"twee uur italo uit de jaren 80
  dat opbouwt, geen Modern Talking"*, *"the top 10 of the House Top 1000"*,
  *"one album of Cerrone from around 1985"*, *"3 songs that match tempo, key
  and genre"* — and gets a set to play, add to the queue or save as a
  playlist. The model only writes a *brief* in the library's own names;
  Velvet picks and orders the songs itself, so a set never holds anything
  but library songs and never exceeds the admin's cap. Request shapes: mixed
  sets with an energy arc, one album or whole albums in track order, named
  songs (one each, every version on request), charts by position (numbered
  folders, countdown on request), rankings from the listener's own
  statistics (most played, recently added …), playlists and smart playlists
  by name, every filter the library views have (starred, never played, play
  counts, date windows, lossless, hi-res), version kinds (12-inch, single,
  instrumental, remix, live), song length, musical key, scenes, labels,
  producers and remix services. Shorthand (FGTH, GM, DMC) is understood.
  Docs: `docs/ai-dj.md`, `docs/API/ai-queue.md`.
- **Mixes like a mix DJ.** A DJ-ordered set is picked from one mixable
  corridor (a seed song; the rest within a few BPM, in a compatible key, of
  the same genre family — only when that costs no quality), laid on a tempo
  ladder where no two neighbours are more than about 2.5% apart (3 BPM at
  125), and keyed on the Camelot wheel: the next song is in the same key, one
  step round the wheel or the relative major/minor, repaired from the
  corridor when it is not. The result page shows the largest tempo step and
  the harmonic transitions. "Songs that match each other" is the strict
  version: one tempo, one genre tag, different artists.
- **The model reads the library, not its memory.** Every request's phrases
  are looked up in the search index first and the model is told what they
  are here (title, artist, folder); the library summary lists charts
  (numbered folders), series ("name + year" titles such as Grandmix
  1982–2022), collections and playlist names; one song is one song (no
  7-inch, 12-inch and remix of the same song in one set).
- **Honest answers.** A name that exists in the library but outside the
  listener's current selection is reported as such, with where it is; the
  model's "I'll play …" summary is never shown over an empty result; every
  relaxation, cap, chosen album, chart position range, corridor and seed is
  a note on the page. Without a model (no key, budget spent, offline) a
  rule-based reader in English and Dutch writes the brief and the page says
  so.
- **Library notes — what the AI knows about your library.** Once, after
  reading a digest of every folder (size, years, lengths, artists, genres,
  albums, file names, three levels deep), the model writes what each folder
  is in music-history terms, with the names people use for it; the admin
  page lists, filters and edits them (an edited note is never overwritten),
  and the AI DJ reads them on every request. Later passes describe only new
  or changed folders.
- **Nothing is sent before you have seen the price.** Saving a key reads
  nothing; the settings card shows what one full pass over your library
  would cost at the configured model and on the others, per 1,000 songs,
  and per AI DJ request, with a checkbox "Read my library after saving".
- **What the AI sees and does**: provider, endpoint, usage, every call with
  tokens, cost and result, and the exact prompts of every task.
- **Genre families in profiles** (Profile 1, 2, …; Auto-DJ uses the active
  one), one-pass background analysis of all tags and folders, undo, and an
  overview of what the active rules do to every song.
- **Your own model instead of Claude**: any OpenAI-compatible server (Ollama,
  LM Studio, llama.cpp, vLLM, LocalAI, Jan) under *Advanced*, with a
  connection test.
- **House notes for the DJ**: the owner's shorthand and taste, appended to
  every briefing; `A = B` lines double as aliases for the rule-based reader.
- Admin: `POST /api/v1/admin/users/allow-ai-dj` and the AI DJ switch per
  user; AI-assist endpoints for library notes, profiles, activity, context,
  overview and the cost estimate (`docs/API.md`).

### Changed

- **Auto-DJ stays in the same corner after a Last.fm miss.** When Last.fm had
  no similar artists for the playing song, Auto-DJ dropped the similar-artist
  scope and the next pick could come from anywhere in the library; that
  artist then became the new starting point, and it rarely found its way back.
  Mid-session it now keeps the last list that worked ("staying close to Donna
  Summer") until an artist with its own list comes along. A song you start
  yourself still starts fresh.
- **Session genre anchor.** Genre continuity is now scored against the
  current song and the genre family that dominated the session so far (the
  song you started and the last 8 picks). One off-genre pick, or a song
  without a genre tag, no longer sets the direction for the rest of the
  session.

### Fixed

- **Similar artists for credits separated by ";" or ",".** Credits such as
  "Martin Garrix; Ed Sheeran" or "Quentin Harris, Byron Stingily" got no
  similar artists from Last.fm, because only the whole credit was looked up.
  The individual artists are now tried after the whole credit, the same way
  "feat." and "&" credits already were.

### Dependencies

- axios 1.21.0, joi 18.3.1, music-metadata 12.3.2; the `qs` override raised
  to 6.17.0 (closes GHSA-6pq8-jhm2-2vcw) — `npm audit` reports no known
  vulnerabilities.
- Removed two unused dependencies: `@distube/ytdl-core` (the YouTube
  downloader runs the bundled yt-dlp binary) and `escape-string-regexp`.
- Runs on Node 24.22.1; the Docker image builds from `node:24-slim`.

## v0.7.3 (2026-10-26)

Security: body-parser and undici updates

### Security

- `body-parser` 2.3.0 → 2.4.0 (used by Express to read request bodies). Fixes
  a high-severity denial of service: trailing bytes after a compressed request
  body could tie up the server
  ([GHSA-27r3-jxmh-p828](https://github.com/advisories/GHSA-27r3-jxmh-p828)).
- `undici` 7.29.1 → 7.30.1 (HTTP client used by the YouTube downloader).
  Fixes three advisories: a high-severity crash on responses with too many
  content-encodings
  ([GHSA-xjj6-f33q-929c](https://github.com/advisories/GHSA-xjj6-f33q-929c)),
  unbounded memory use in its EventSource parser
  ([GHSA-4qv8-2p9j-2685](https://github.com/advisories/GHSA-4qv8-2p9j-2685)),
  and a Subresource Integrity bypass
  ([GHSA-f72v-6w45-q472](https://github.com/advisories/GHSA-f72v-6w45-q472)).
- Same update as Dependabot PR #118. `npm audit` reports no known
  vulnerabilities after this release.

## v0.7.2 (2026-10-25)

New: restore the previous queue after an album or song replaced it

### Added

- **Restore previous queue.** Clicking a track in an album plays the full
  disc from that point and replaces the queue; one accidental click used to
  throw the old queue away. The Up Next bar of the queue panel now shows a
  **Restore previous queue** button whenever a queue was replaced. It puts the
  old queue back and continues the song that was playing from where it was
  (paused if it was paused). Works for albums, single songs and **Clear
  queue**. A second click in the same album keeps the original queue as the
  one to restore. Kept for the browser session; the button disappears after
  use. Details in `docs/albums.md`.

## v0.7.1 (2026-10-25)

Fix: artist pages for libraries organised by artist folder

### Fixed

- **Other artists' albums on an artist page.** With an Albums-Only library,
  an artist folder with album subfolders becomes a "series" in the Album
  Library, and the artist page matched series names with a plain substring
  check. "Black Sabbath" contains the letters "abba", so ABBA's page showed
  Black Sabbath's albums. Series names now have to contain the artist as a
  whole word ("Cerrone Discography" still matches Cerrone).
- **Empty artist page for songs directly in an artist folder.** Songs in
  `Artist/song.mp3` (no album subfolder) were skipped when building the artist
  profile, which left the page empty in the TV app and in the profile API.
  They now form a release of their own.
- **Song counts too low by one or more.** A "feat." credit only joined its lead
  artist when that artist had at least 10 songs, so in a smaller library
  "Afrojack feat. Eva Simons" became a separate artist and Afrojack showed 5
  songs instead of 6. Explicit `feat.`, `ft.` and `featuring` credits now
  always count for the lead artist when that artist exists. "vs", "&" and "x"
  collaborations are unchanged. The artist list gets shorter as one-off
  "feat." entries disappear; no songs are lost.

All three date back to the first Velvet release and are not caused by v0.7.0.
The artist index is rebuilt automatically after the next scan, or right away
via Admin → Database → Rebuild Artist Index.

## v0.7.0 (2026-10-23)

Security release: full static-analysis audit of the whole codebase

A complete scan of the code with opengrep 1.32.0 (572 rules: JavaScript,
TypeScript, secrets, Dockerfile, YAML, Bash, HTML) over every tracked file,
including the two 1 MB+ frontends the scanner skips by default. All 2,072
findings were triaged; every real issue is fixed below, false positives are
documented in `docs/dev/security-scan.md`. 34 new regression tests.

### Security

- **Server-side request forgery (SSRF).** The private-address guard only
  looked at the hostname text. A domain that resolves to an internal address,
  `0.0.0.0`, an IPv6 literal in brackets (`[::1]`) or a redirect to an internal
  host all got through. The guard now resolves DNS and checks every address,
  pins the connection to the checked address, and re-checks every redirect hop.
  Covers radio streams, radio logos, now-playing metadata, recordings and
  podcasts (feeds, images, episode downloads).
- **Jukebox sessions.** Session codes were looked up in plain objects, so
  `__proto__`, `toString` and similar names counted as valid codes. On the
  unauthenticated now-playing endpoint that let anyone overwrite the cache's
  prototype and fake another session's now-playing state. Sessions now live in
  `Map`s, and the remote page's inline JSON escapes `<`.
- **Cross-site scripting (XSS) in the player.** Folder names in the file
  explorer and tag workshop breadcrumbs, Sonos favourite/browse IDs and tokens,
  cover URLs from Deezer, iTunes and Discogs, album years, track numbers and
  the scan-progress library name were written into HTML unescaped. All are
  escaped now.
- **XSS in the admin UI.** Confirm dialogs render HTML, and usernames, folder
  names and album paths were passed in raw. Toasts showed server error text as
  HTML. Both are escaped now; toasts are escaped once, centrally.
- **XSS in the mobile player.** Radio station logos stored as a local filename
  were put into an image URL unencoded.
- **Remote SVG on Velvet's origin.** Radio logos can be SVG. Both
  `/album-art/*` and `/api/v1/radio/art` now send a sandbox
  Content-Security-Policy, so an SVG opened directly can never run script.
- **XML injection.** The Sonos browse request took `browseFlag` straight from
  the query string into SOAP; it is now limited to its two valid values. DLNA
  year, track number and file size are written as integers only. The Subsonic
  XML escaper now also strips characters XML forbids and escapes `'`, so an odd
  tag can no longer break a Subsonic client's parser.
- **Tag Workshop.** A manual year override is now stored as a number.
- **Migration import.** Uploading an import ZIP crashed the whole server
  (the unfinished import called a function that doesn't exist). It now answers
  "Import is not available yet", and the import cleanup/status routes only
  accept their own import IDs instead of any folder under `/tmp`.

### Cleanup

- An unused gradient variable in the visualiser, and a tag-alias lookup that
  could hit `Object.prototype`, are fixed.

## v0.6.16 (2026-10-23)

Maintenance: dependency updates and a follow-redirects security fix

### Security

- `follow-redirects` 1.16.0 → 1.16.1, a transitive dependency of `axios`
  and `http-proxy`. It fixes two high-severity advisories where credential
  headers could survive a cross-origin redirect
  ([GHSA-q3jh-wrc6-jgq8](https://github.com/advisories/GHSA-q3jh-wrc6-jgq8),
  [GHSA-8r9p-f939-6h3c](https://github.com/advisories/GHSA-8r9p-f939-6h3c)).

### Updated

- `music-metadata` 12.2.3, `joi` 18.3.0, `file-type` 22.2.0.
- Dev/CI: `eslint` 10.13.0, `aquasecurity/trivy-action`.

## v0.6.15 (2026-10-19)

Fix: search results in disc folders play again instead of opening an empty album

### Fixed

- Clicking a song in search results did nothing useful when the song sat in
  an Albums-Only folder inside a disc subfolder, such as
  `…/2012 - Voyage (Special Edition) (2CD)/cd2/`. Velvet tried to open the
  song's album, but only looked for an album at the exact `cd2` folder. The
  Album Library stores the album one level up, so the lookup failed and
  Velvet fell back to the song's `album` tag ("Best Of"). That opened an
  empty album view, and the song was neither played nor queued.
  The lookup now also checks the parent folder, so disc subfolders open
  their album. When no album matches, the song simply plays instead of
  opening an album guessed from its tag.

## v0.6.14 (2026-10-13)

Fix: Docker image now actually ships ffmpeg, yt-dlp, fpcalc and rsgain

### Fixed

- The Docker image was meant to come with ffmpeg, yt-dlp, fpcalc and
  rsgain pre-installed, but every one of those downloads had been failing
  silently during the build. The base image was installed without
  `ca-certificates`, so `wget` couldn't open any HTTPS connection.
  Containers still worked, because Velvet fetches missing tools on first
  start, but that first start took several minutes longer than it should.
  The image now installs `ca-certificates`, and all four tools are inside
  the image again on both amd64 and arm64 (rsgain on amd64 only, as
  before).

## v0.6.13 (2026-10-13)

Maintenance: dependency and tooling updates, fpcalc 1.6.1

### Updated

- `express` 5.3.0, `nanoid` 6.0.2 and `music-metadata` 12.2.0. The
  music-metadata major bump was checked against 493 real library files
  across all 14 formats in the database: no parse errors, and every tag,
  duration, bitrate and cover matches v11 except that OGG files now
  report `lossless: false` instead of leaving it empty (unused by Velvet).
- **fpcalc (Chromaprint) 1.5.1 → 1.6.1.** Fingerprints are bit-for-bit
  identical to 1.5.1, so existing AcoustID matches stay valid. An existing
  1.5.1 binary is upgraded automatically on next start, and if the
  download fails the old binary is kept. Every archive is SHA256-verified.
- **Linux arm64 now gets a bundled fpcalc.** Chromaprint publishes an
  official arm64 build since 1.6, so arm64 installs (including the arm64
  Docker image) no longer depend on a system-installed `fpcalc`.

### Docker

- The image now ships fpcalc 1.6.1 on both amd64 and arm64.
- Release builds always pull the newest `node:24-slim` base and never
  reuse cached yt-dlp/ffmpeg/rsgain downloads, so every image carries the
  latest versions of those tools.

## v0.6.12 (2026-10-08)

Fix: play-on-add while paused, LXC docs verified, dependency updates

### Fixed: adding a song while paused now plays it

- Choosing "play" on a song while the player was paused only appended it
  to the queue and left playback paused, so nothing seemed to happen.
  `queueAndPlay` now treats a paused player like an idle one and starts
  the chosen song immediately.

### Docs: Proxmox LXC / Incus install marked as verified

- `docs/lxc-incus.md` no longer carries the "needs real-hardware
  verification" warning. The installer and container wizard have been run
  end-to-end on a real Proxmox VE host across v0.6.1–v0.6.11, covering
  privileged and unprivileged containers and both NFS and SMB/CIFS music
  sources.

### Maintenance

- Dependency updates: `file-type` 22.1.1, `music-metadata` 11.16.1,
  `ws` 8.22.0, `sharp` 0.35.5, `@simplewebauthn/server` 14.0.3,
  `fast-xml-parser` 5.11.2; dev tooling `eslint` 10.12.0, `globals`
  17.13.0, `eslint-plugin-sonarjs` 4.2.2; CI `aquasecurity/trivy-action`.
- The LXC installer test now calls `bash` by absolute path, which fixes
  the CI lint gate that was blocking every open pull request.

## v0.6.11 (2026-10-01)

New: Admin → Network Shares, plus LXC contribution fixes

### Added: mount an NFS/SMB share directly from the admin UI

- A new **Admin → Network Shares** page mounts an NFS or SMB/CIFS share
  directly from inside Velvet itself — no shell access to the server
  needed. Works on any install running as root (Docker, bare-metal, a
  privileged LXC/Incus container). Needs Velvet's own process to be root,
  since mounting a filesystem is a privileged kernel operation regardless
  of which user asks; on an **unprivileged** LXC/Incus container this can
  never work at all, a confirmed kernel limitation, and the page says so
  with its own specific message rather than a generic error.
- Built specifically to close a real gap found while checking Velvet's
  Proxmox LXC installer against community-scripts' own contribution
  guidelines directly: their review checklist rules out "hand-written host
  commands in a platform-neutral CT script," which is exactly what the
  wizard's NFS/SMB mounting is. This gives a future, submission-ready
  version of the installer somewhere to point the admin instead, without
  touching the host at container-creation time. This repo's own installer
  keeps its existing automatic mounting unchanged — the two are
  independent, not a replacement for one another.
- New endpoints `GET`/`POST /api/v1/admin/network-mount` and
  `DELETE /api/v1/admin/network-mount/:name`, documented in `docs/API.md`.
  Full write-up, including the root-privilege and unprivileged-container
  requirements, in [`docs/network-shares.md`](docs/network-shares.md).
- 24 new automated tests covering the input validation and `/etc/fstab`
  handling directly — the parts worth getting exactly right since they
  touch a real system file.

### Fixed: Proxmox LXC — the container wizard now tries a local checkout first

- `ct/velvet.sh` now tries a local sibling `core` checkout before falling
  back to `curl`, matching community-scripts' own contribution template
  exactly — no behavior change for the normal one-line install, which has
  no local checkout and falls straight through to the same `curl` as
  before.

## v0.6.10 (2026-10-01)

NFS/SMB now actually works on unprivileged containers

### Fixed: unprivileged containers (the default) couldn't mount NFS or SMB at all

- Reported live: `mount.nfs: Operation not permitted` on an unprivileged
  container, even with the mount feature correctly enabled — privileged
  worked. Researched properly rather than patching on a guess again:
  confirmed across multiple independent sources that NFS and CIFS cannot be
  mounted directly inside an unprivileged container at all. It's not an
  AppArmor restriction the `mount=nfs`/`mount=cifs` feature can unblock —
  the kernel's own client code for both filesystems has no support for the
  user-namespace mechanism unprivileged containers depend on. That feature
  flag was correct and is still needed for privileged containers; it was
  never going to be sufficient on its own for unprivileged ones.
- Fixed the only way that actually works, confirmed consistently across
  every source checked: on an unprivileged container, the share is now
  mounted on the Proxmox/Incus **host** instead, then given to the
  container as the same kind of bind mount the local-folder option already
  uses. Nothing changes about how you use the wizard — same three options,
  this just happens automatically based on which kind of container is
  being created. SMB mounts set up this way use the UID mapping a default
  unprivileged container expects, so files written from inside it come out
  owned correctly on the host.
- [`docs/lxc-incus.md`](docs/lxc-incus.md) substantially rewritten to match
  — including correcting an earlier, now-disproven claim that NFS/SMB
  shares don't have the permission considerations local folders do.

### Added: a notice explaining what NFS/SMB actually does, right when you choose it

- Right after picking NFS or SMB, before any server details are asked for,
  the wizard now explains what's about to happen: privileged mounts inside
  the container, unprivileged mounts on the host automatically instead,
  either way the host itself needs network access to the share, and for
  SMB specifically that the password goes into a root-only file.

## v0.6.9 (2026-10-01)

Fix an unkillable hang right after choosing NFS/SMB

### Fixed: Proxmox LXC — the wizard could freeze solid, Ctrl-C did nothing

- Reported live: right after confirming NFS or SMB mount support, the
  install wizard would freeze completely — an animated spinner stuck on
  screen, unresponsive to Ctrl-C, only killable by closing the terminal
  outright. Root cause, confirmed by reading the engine's own spinner
  implementation: the confirmation message started an animated spinner that
  only a matching follow-up message stops, and the very next thing the
  wizard does is open the container-creation dialog screen. The still-
  running spinner fought that screen for control of the terminal — exactly
  the "frozen, Ctrl-C does nothing" symptom, since the dialog's own input
  handling was intercepting keystrokes that never reached it.
- Fixed by adding the missing stop. The same gap, found while auditing
  every other instance of this pattern in the file, existed in the host
  share-test's package installer too — harmless there since the code
  calling it always stopped it a few lines later, but fixed anyway, and
  used the chance to drop a redundant duplicate error message.

## v0.6.8 (2026-10-01)

A no-admin-account warning, plus two Proxmox LXC wizard fixes

### Added: a persistent warning in the admin area when no account exists yet

- Velvet starts in open mode (no login required) until an admin account is
  created — true for every install method, not just this one. There was
  previously no indication of that anywhere in the app. The admin area now
  shows a banner on every screen while this is the case: "No admin account
  is configured — this instance is open to anyone who can reach it," with a
  button straight to creating one. Not dismissible — it reflects the real
  state and disappears on its own once an account exists. Uses the
  `hasUsers` flag the public ping endpoint already exposed; the player was
  already reading it internally but showed nothing to the visitor either.

### Fixed: Proxmox LXC — Advanced Settings silently dropped NFS/SMB mount support

- Reported from a real install: choosing NFS or SMB as the music source,
  then going through the container wizard's Advanced Settings, showed the
  "Mount Filesystems" step as empty — and, more than a display issue, going
  through that screen actually discarded the container feature NFS/SMB
  mounting needs. The step reads a different variable than the one the
  wizard was setting, and unconditionally overwrites the real setting with
  whatever it showed. Fixed: the wizard now seeds both, so the step shows
  the correct value and survives the Advanced Settings flow either way.

### Fixed: Proxmox LXC — container description showed broken, irrelevant links

- Reported from a real install: the container's Proxmox Summary/Notes
  panel showed "Sponsoring & Donations" and "Open Script Page" badges
  pointing at community-scripts.org's own catalog and donate pages —
  Velvet isn't in that catalog, so the script-page link 404'd, and the
  donate link had nothing to do with this project. Its GitHub link also
  silently defaulted to community-scripts' own repository rather than this
  one. Replaced with a plain link to this repo, nothing else.

## v0.6.7 (2026-10-01)

Fix two real bugs reported from a live NFS install

### Fixed: Proxmox LXC / Incus — the music library wasn't configured after a successful mount

- Reported from a real install: the NFS share mounted correctly at the OS
  level, but Velvet itself showed no folder and no library at all. Cause:
  the wizard started Velvet once, immediately after creating the container,
  before the mount or the first-run environment file existed, then relied
  on a second restart afterward to catch up — one unnecessary moving part,
  and exactly where it went wrong on this install. Fixed by removing it:
  the installer now installs Velvet without starting it, the wizard
  finishes mounting the library and writing the environment file, and only
  then starts Velvet — once, already fully configured, the same guarantee a
  Docker container gets from never starting without its environment set.

### Fixed: Admin → Folders → Browse failed with "Failed to get directory content"

- Same install's server log showed `ENOENT ... scandir '/home/velvet'`. The
  system user Velvet runs as never had a real home directory, but Linux
  still recorded `/home/velvet` as one — the admin file-browser's default
  starting point when opened with no path yet. Fixed: the installer now
  gives that user an explicit home directory that actually exists.
- Both fixes have new automated test coverage in
  `test/integration/contrib-lxc-installer.test.cjs`.

## v0.6.6 (2026-10-01)

Docs: explain the two harmless 404s at wizard startup

### Documented: the two `curl: 404` lines some admins see at startup are expected

- Also reported alongside the v0.6.5 crash: two `curl: (22) The requested
  URL returned error: 404` lines right when the install wizard starts.
  Confirmed, by directly reproducing the exact reported command with a full
  trace rather than reading the source alone: these come from the
  community-scripts engine's own optional custom-banner lookup for apps in
  its official catalog. Velvet isn't one, so both requests 404 — and the
  trace shows the engine handling that completely normally, continuing
  straight on to the regular banner right after. Nothing is broken and
  nothing needed fixing in `ct/velvet.sh`; the lookup URL is hardcoded in
  the upstream engine, not something a third-party script can redirect or
  suppress.
- [`docs/lxc-incus.md`](docs/lxc-incus.md) now explains this in the
  troubleshooting table, so it reads as expected rather than alarming.

## v0.6.5 (2026-10-01)

Fix a live crash on Cancel in the Proxmox LXC / Incus wizard

### Fixed: cancelling a dialog in the install wizard crashed the script

- Reported from a real Proxmox run: cancelling the music-library menu
  aborted the whole installer with "exit code 1 (General error)" instead of
  skipping gracefully. Root cause: the community-scripts engine runs app
  scripts under strict error handling, and `whiptail` exits with a non-zero
  code on Cancel/Esc by design — two of the wizard's dialogs had no guard
  against that, so a cancel was treated as a fatal error rather than the
  expected "skip" outcome it was supposed to mean.
- Fixed in three places: both `whiptail` menus now resolve to "skip" when
  cancelled; a related spot in the SMB/CIFS test code captured a command's
  exit status in a way that wasn't protected against the same strict-error
  mode; and all four text-answer prompts got the same defensive treatment.
- Verified by reproducing the exact reported crash — a scriptable fake
  `whiptail` drove the real, unmodified script logic through cancelling
  each dialog, under the same strict error handling the real engine uses —
  and confirming it now resolves cleanly instead of aborting. The
  plain-text fallback path (no `whiptail` present) was verified the same
  way through a real pseudo-terminal, covering the password-retry and
  test-failure-retry flows together.
- [`docs/lxc-incus.md`](docs/lxc-incus.md): cancelling any dialog in the
  wizard is now documented as always meaning "skip," never a crash.

## v0.6.4 (2026-10-01)

Proxmox LXC / Incus: verify the NFS/SMB share up front

### Added: real mount verification, right after the share details are entered

- The container wizard now does a real tentative mount of the NFS or SMB
  share — on the Proxmox/Incus host itself, read-only, then unmounted —
  immediately after the details are entered, before the container is even
  created. A format check only catches typos; this also catches an
  unreachable server, an export that doesn't allow this host, or a wrong
  password. `nfs-common`/`cifs-utils` are installed on the host
  automatically if missing (Debian/Ubuntu; fails closed with a clear
  message elsewhere).
- On a failed test, three choices: try different details, proceed anyway
  unverified (the host and the eventual container can genuinely see the
  network differently — same server, different VLAN, is a real case this
  covers), or skip the music library for now.
- Verified for real against an unreachable test address: both the NFS and
  SMB test paths fail within a bounded time (10-14 seconds, not hanging),
  return cleanly, and leave no leftover temp files; the package auto-install
  was exercised live as well.
- [`docs/lxc-incus.md`](docs/lxc-incus.md) documents the new step and the
  three-way choice on failure.

## v0.6.3 (2026-10-01)

Proxmox LXC / Incus: NFS and SMB shares, and a cleaner wizard

### Changed: Proxmox LXC / Incus — the container wizard asks one question, not five

- The install wizard no longer asks for an admin account or extra library
  folders before the container exists — checked against real install
  scripts from the community-scripts catalog (PiHole, Immich, n8n,
  WG-Easy), none of which ask for app configuration at container-creation
  time. Velvet already starts in open mode with everything configurable
  from its own admin UI afterward, the same as a plain `docker run` with no
  options, so there was nothing here that needed asking before the
  container exists.
- The one question that remains — where the music library lives — is the
  one with a real reason to be asked up front, since it decides what gets
  attached to the container at creation time. It's now a proper `whiptail`
  menu matching the rest of the wizard's look (a coloured plain-text
  fallback covers hosts without `whiptail`), with three real options:
  - a local folder on the host, bind-mounted in (the original option);
  - an **NFS share** (`server:/export/path`), mounted inside the container;
  - an **SMB/CIFS share** (`//server/share`), with a username/password
    prompt — the password is asked twice and must match before continuing.
- Fixed two bugs found while verifying this with scripted input rather than
  by reading the code: the plain-text fallback's menu text was leaking into
  the captured answer through command substitution, and "leave blank to
  skip" silently didn't work for the local-folder prompt (a default value
  was substituted in instead), which combined with an uncapped retry loop
  meant it could hang indefinitely on a host where the example path doesn't
  exist. The same mistake independently corrupted every SMB password with a
  stray leading newline. All fixed; every retry loop is now capped with a
  path to skip.
- [`docs/lxc-incus.md`](docs/lxc-incus.md) updated to match.

## v0.6.2 (2026-10-01)

Fix the in-container update command from v0.6.1

### Fixed: Proxmox LXC / Incus — `update` run inside the container

- v0.6.1's container wizard leaves a standard `update` command in every
  Velvet container (community-scripts' own convention, written
  automatically during install). Running it would have failed outright:
  the update logic was wrapped in `pct exec`/`incus exec` as if it always
  ran on the Proxmox/Incus host, but `update` actually runs *inside* the
  container, where neither `pct` nor `incus` exists. Caught by checking the
  real community-scripts engine source and a real shipped app's install
  script, not by guessing. Fixed to run entirely locally inside the
  container, matching how every other app in that ecosystem does it.
  Re-running the host-side one-liner against an existing container was
  never affected — only the in-container `update` command was broken.
- [`docs/lxc-incus.md`](docs/lxc-incus.md) now documents `update` as a
  second, equivalent way to update a container, alongside re-running the
  host one-liner.
- The README was missing any mention of the Proxmox LXC / Incus install
  path added in v0.6.1 — added to the Quick Start guide links, the
  Installation table, and the Documentation table.

## v0.6.1 (2026-10-01)

One-command install for Proxmox LXC and Incus

### Added: run Velvet in an LXC (Proxmox VE) or Incus container, no Docker needed

- One command creates a container and installs Velvet into it, and the same
  command re-run later updates it: `bash -c "$(curl -fsSL
  https://raw.githubusercontent.com/aroundmyroom/Velvet/main/contrib/lxc/ct/velvet.sh)"`.
  It asks the usual container questions — ID, hostname, disk, CPU, RAM,
  storage, network — with a default-vs-advanced screen and a verbose toggle
  for the install log, then a few Velvet-specific ones: where your music
  library lives on the host (bind-mounted in), and an optional admin
  username/password. Everything is skippable and can be set up later from
  the admin UI instead.
- Works on **both Proxmox VE and Incus** from the same command — it detects
  which one it's running on and uses the matching backend.
- The installer itself (`contrib/shared/velvet-install.sh`) has no
  dependency on Proxmox, Incus, or any third-party framework — it's a
  single script that installs Node, clones a release, runs `npm install`,
  and sets up the same `systemd` service `docs/install.md` already
  documents for bare-metal. It works standalone on any plain Debian box too.
  Updating prefers the real [Admin → Updates](docs/updates.md) API added in
  v0.6.0 — the identical code path as clicking the button there — and falls
  back to a direct git/npm update if the app isn't reachable yet.
- Full guide, including the one bind-mount permission detail worth knowing
  (privileged vs. unprivileged containers and the host music folder) in
  [`docs/lxc-incus.md`](docs/lxc-incus.md).
- **New, and only lightly worn in**: this has been checked with dry-run
  simulations, static analysis, and automated tests, but hasn't yet seen
  heavy real-world Proxmox/Incus mileage the way Docker and bare-metal have.
  If something doesn't fit your setup, it's worth a report.

## v0.6.0 (2026-10-01)

In-App Updates, Samsung TV Now Playing Matches the Album Art

### Added: update Velvet from the admin area (Admin → Updates)

- A new **Updates** page under Server shows the installed version next to the
  latest GitHub release and that release's notes. The sidebar item itself wears
  a red badge with the new version number as soon as the admin area opens, so a
  release is noticed without visiting the page. Reading the notes changes
  nothing — updating is a separate, explicitly confirmed step, and only an admin
  can see the page or press the button.
- Before offering it, the page checks whether *this* install can update itself
  and shows each check with a ✓/✗: bare-metal git checkout pointed at the official
  repository, no local changes or local commits, the OS user Velvet runs as can
  write the application folder, npm available, and what will restart the service
  (systemd / pm2 / nothing). Every ✗ names the fix — `chown -R <user> <folder>`,
  commit or revert the listed files, and so on — rather than failing halfway.
- The update itself does what `docs/install.md` tells you to do by hand: `git
  fetch`, fast-forward to the release tag (staying on your branch, so a later
  manual `git pull` still works), `npm install --omit=dev` only when the lockfile
  changed, verify, then exit for systemd/pm2 to restart (or, with no service
  manager, start a new copy of itself). Every step's output — including npm's —
  streams to the page as a progress bar and live log; the page then waits for
  the server to come back on the new version and reloads itself. A failure in the
  middle rolls the checkout back to the previous version and leaves Velvet running.
- Inside Docker the page checks and shows release notes too, but updates by the
  only correct route there: it prints the `docker pull` / `docker compose up -d`
  commands for the new image tag (or use Portainer, Dockhand, Watchtower). See
  `docs/updates.md`.

### Added: Samsung TV Now Playing screen tints itself from the album art

- The Samsung TV app's full-screen Now Playing background was a fixed purple
  gradient for every track. It now samples the current album art's dominant
  colour and tints the glow to match, the same dominant-colour extraction the
  desktop web player already uses for its "Dynamic accent colour" option —
  Tizen was the one client still using a static colour. Kept deliberately
  subtle (a dark, moody tint, not a bright wash) and scoped to just the Now
  Playing background; D-pad focus colours and the rest of the UI are unchanged.

## v0.5.30 (2026-09-30)

Sonos Keeps Playing While the Browser Sleeps

### Fixed: Sonos still went silent at the end of a track when the browser tab was asleep

- v0.5.29 taught the player to move on when the speaker finished — but a player that
  is not running at all cannot move on. Chrome freezes a background tab after about
  five minutes unless it is audibly playing, and a tab that is casting (silent by
  design) is not: no heartbeat, no end-of-track, no next cast. Seen right after the
  release: the speaker finished a track at 14:20:04, the player's last saved state was
  4 seconds later at 3:51, and the room stayed silent.
- The server now carries on by itself. It remembers what it put on the speaker and
  when; if the speaker reports it finished that track (verified against the wall
  clock) and no player casts anything within 12 seconds, the server casts the **next
  track from the player's own saved queue** — the same queue a page reload restores —
  and logs it (`cast-queue ▶ … (server auto-advance: …)`). It never picks music: with
  nothing queued after the finished track it says so and stays silent. When the
  browser wakes up it catches up with what the server did — jumping its own queue to
  that track and positioning its clock where the speaker is — instead of restarting
  the track or playing something else. Each auto-advance is one track; Auto-DJ keeps
  one pick queued ahead, so a sleeping tab still gets the music it had lined up.
- Two follow-ups found right after, from the same fully-backgrounded session: the Now
  Playing bar could stay stuck on the previous song even though Auto-DJ was correctly
  working off the new one underneath — updating the bar was ordered after side-effect
  code (loading the audio element, fetching the waveform, casting) that occasionally
  didn't finish in a heavily throttled tab, so it never ran; the bar now updates first,
  from the queue state alone, before any of that. And the auto-advance above only ever
  moves through a queue the browser had already built — when Auto-DJ's own pick chain
  (two Last.fm calls, a DB query, saving the queue) didn't finish either, the saved
  queue simply stopped growing and the server had nothing left to advance to. The
  server now picks one plain track itself in that case (this user's library only, no
  scoring — the same tier a third-party client's shuffle gets) rather than leave the
  room silent; the browser's own Auto-DJ takes back over the moment it's next alive.
  The keep-alive from the first fix was also upgraded from a silent DC signal to an
  actual quiet tone (17.4 kHz, well above normal hearing at normal volume) — closer
  to what a browser's "is this tab playing audible media" check is actually looking
  for, since a non-oscillating signal likely never qualified. Best-effort: no web page
  can force a browser to never freeze a hidden tab; the server-side fallback above is
  what makes the room's silence not depend on it working.

## v0.5.29 (2026-09-30)

Sonos End-of-Track Fix, Auto-DJ in the Server Log

### Fixed: Auto-DJ silently lost its similar-artist signal on "Fe." credits

- When the playing track's artist was credited as e.g. "Martin Solveig Fe. Roy
  Woods", the Last.fm similar-artist lookup asked for that exact string, got
  nothing back, and never fell back to "Martin Solveig" — the "Fe." shorthand was
  not one of the separators Velvet recognised (feat./ft./featuring/vs./pres./x).
  With no similar artists, that one pick was made on BPM, key, era and genre alone
  across the whole collection, which is how a modern dance run could jump to an
  80s Italo track. 384 artist credits in a real library used this shorthand. "Fe."
  is now a recognised separator, and a track number that leaked into the artist
  tag ("12. Joel Corry Fe. MNEK") is stripped before the lookup as well.

### Added: Auto-DJ decisions are now visible in the server log

- `journalctl -fu music.service` now shows why Auto-DJ picked what it picked, without
  the browser console: one line for the Last.fm similar-artist lookup (what came back
  and via which part of the credit — or `→ 0 (tried: …)`), one for the candidate pool
  (scope, and any fallback that widened it), and one `[autodj] ▶` line when the pick
  starts playing: score, pool size, similar artists in play, an active genre escape,
  and the BPM/key/year/genre change from the previous track. Bounded by construction —
  every field is capped, text is truncated, no candidate lists — a full day of Auto-DJ
  is a few dozen KB.

### Fixed: Sonos went silent at the end of a track and replayed it instead of moving on

- The speaker would finish a track and then just stop — no next track — and when the
  browser came back it replayed the *same* song from the middle. Cause: since v0.5.25
  the web player's own muted playback is the only clock, and a browser tab that is
  suspended or throttled (lid closed, background window, battery saver) or stuck
  buffering simply stops counting, while the speaker streams the file straight from the
  server and reaches the end regardless. The speaker's "stopped" was then read as "the
  stream dropped" and the track re-cast from the stale position. The heartbeat now checks
  the wall clock: when the speaker is stopped and, since the cast, it has had the whole
  track's worth of real time, it finished — Velvet advances to the next track exactly as
  it would at the track's natural end. The next cast's log line says why
  (`cast-queue ▶ … (speaker finished the previous track; web player clock was at 2:55/4:54)`).
  A stop *before* that point is still treated as a dropped stream and re-cast, as before.
- And the reason the browser's clock fell behind at all — with the browser open and only
  the tab in the background — is fixed too: casting silenced the browser through the audio
  graph (a gain of 0, so the VU meters keep working), and a graph producing pure silence
  lets Chromium close the real audio device and run the graph off a timer that lags in a
  background tab, taking the playback clock with it. An inaudible keep-alive signal now
  keeps the device open while casting, so the clock runs in real time again. If the clock
  ever falls behind anyway, the log says so (`local mirror lagging: advanced 4s in 30s of
  wall clock`).

### Fixed: Sonos refused a track whose tags contained control characters

- A track with a mangled tag — seen live on a WAV whose album field held stray
  control characters where "×" and "⅓" used to be — could not be cast to Sonos at
  all: the speaker rejected every attempt (UPnP error 402) and the player kept
  retrying with each seek. The metadata Velvet sends is XML, and those characters
  are simply not allowed in XML, so the whole document was invalid. Characters XML
  forbids are now stripped before the metadata is built, the same way the DLNA
  server already does; the track casts normally and the rest of the tag text is
  shown as-is.

## v0.5.28 (2026-09-25)

Reverse-Proxy Login, Pair a Device, and Three Fixes

### Added: reverse-proxy login (SSO) and cross-device pairing

- **Reverse-proxy login.** A reverse proxy — or an auth layer sitting in front of it
  (Authelia, Authentik, tinyauth, ...) — can now sign users in by asserting a trusted
  header, instead of everyone typing a password into Velvet's own form (which still
  works as before). Works behind any proxy that can forward a header, including
  Nginx Proxy Manager, Traefik and Caddy — worked examples for all three are in the new
  `docs/auth-reverse-proxy.md`. The header is only trusted from an admin-configured list
  of proxy IPs/CIDR ranges, plus an optional shared secret that closes the gap where
  another container on the same Docker network could otherwise reach Velvet directly and
  impersonate a user. Configure it under Admin → Settings.
- **Pair a device.** Devices with an awkward keyboard — a Samsung TV remote, a kiosk —
  can now sign in by showing a short code that's approved from an already-logged-in
  phone or browser (User Settings → Pair a Device on the web player, or the You screen
  on the mobile site), instead of typing a password with a D-pad. The Samsung TV app's
  sign-in screen has a "Pair with phone instead" option, and the mobile site can be on
  either side of a pairing — approve another device from You, or sign this phone in via
  a code from the connect screen. Codes are single-use and expire after 5 minutes.

### Fixed: no way back from the desktop site on a phone

- Switching a phone to the desktop site (via "Use desktop site") is sticky by design —
  it stays chosen across visits — but there was no way back once you'd used it; the
  option only existed on the mobile site. Both directions now exist: "Use mobile site"
  from the desktop login screen and User Settings, alongside the existing "Use desktop
  site" option on the mobile site's connect screen and You page.

## v0.5.27 (2026-09-24)

### Fixed: admin artist-image search failed for artist names with accented capitals

- Artists whose stored name had an accented capital letter (e.g. "BLØF") failed every
  case-insensitive name lookup — the admin Discogs/TheAudioDB image-search panel, and any
  other artist match that compares lowercased names, returned "not found" even though the
  artist was in the library. SQLite's built-in lowercase/uppercase functions only handle
  plain ASCII letters; non-ASCII letters passed through unchanged, so a stored "BLØF" never
  matched a search for "bløf". Matching now correctly handles accented and other non-ASCII
  letters everywhere artist names are compared.
- TheAudioDB's shared public test key that background artist-image lookups and the admin
  TheAudioDB candidate search used had stopped working, turning every search into a server
  error. Switched to their other public test key, with an optional environment override if
  it's ever disabled too.

## v0.5.26 (2026-09-24)

### Fixed: refused requests no longer appear in the log as server errors

- A request the server refuses before any feature runs — a body that isn't valid JSON, one
  over the size limit, an unsupported encoding, or a web address with broken percent-escapes —
  was already answered with the right 4xx status, but was logged as a server error with a full
  stack trace. Those checks run before login, so anyone who could reach the port could fill
  the log with error-level entries, and the parser's own message can quote part of what was
  sent. They are now a single warning line naming the method, path and reason, with no stack
  and none of the request contents.

## v0.5.25 (2026-09-23)

### Changed: simplified how Sonos casting works

- **Sonos is now treated as a plain speaker, not a second source of truth for what's
  playing.** The player's own queue always decides what should be playing; when that
  decision changes — a song is picked, the queue advances, Auto-DJ moves on — the
  speaker is simply told to play it. Nothing about what the speaker itself reports is
  used to decide what plays next.
- This replaces a more elaborate design, built up over several fixes this past week,
  that tried to keep a lookahead queue synchronised on the speaker and have the player
  follow along with whatever the speaker was doing on its own. Each fix in that design
  closed one gap and revealed another, which was itself the clearest sign that the
  approach, not any single bug in it, was the underlying problem.
- The trade-off: there is a short gap between tracks now, since each one is sent to the
  speaker individually rather than the speaker gaplessly advancing through a pre-loaded
  window. Controlling playback directly from the Sonos app is no longer specially
  handled — the player does not try to detect or react to it, since the player's own
  queue is the only thing that decides what plays.
- Verified directly against a Sonos speaker: starting a cast, switching cleanly between
  tracks, and mirroring play, pause and seek commands all work correctly under the new,
  much simpler design.

## v0.5.24 (2026-09-23)

### Fixed: Sonos could suddenly jump back to a much older, already-played track

- **A long Sonos session could suddenly start playing something from hours earlier,
  with no explanation and nothing new added to the visible queue.** Keeping the
  device's own queue intact rather than rebuilding it on every track change (shipped
  earlier this week) has a consequence nothing was addressing: the device's queue only
  ever grows, so its first position permanently holds whatever was cast right at the
  very start of the session. Confirmed directly on hardware: a Sonos speaker that
  briefly runs out of queued tracks — which can happen if adding the next tracks ever
  lags behind for a moment — reports itself back at that first, now very old, position
  rather than simply pausing in place.
- The player now periodically removes already-played tracks from the device's queue
  (keeping a small amount of recent history) once enough have built up, so that first
  position is never far behind what's actually playing. Every fresh cast also
  explicitly sets the speaker to normal (non-repeating, non-shuffled) playback, closing
  a related way old content could resurface.
- Confirmed live from a session log, then reproduced and verified directly against the
  affected speaker before shipping.

## v0.5.23 (2026-09-23)

### Fixed: picking a song while Sonos had taken over silently did nothing on the speaker

- **Selecting a song to play could update the player but never reach the Sonos
  speaker**, with no error shown. This was a side effect of yesterday's protection
  against the player fighting a genuine handover to the Sonos app: it also blocked the
  one action that should always be able to take control back — explicitly choosing a
  song to play, exactly like pressing Play already does.
- Picking a song now always reaches the speaker, the same way pressing Play already
  did. Automatic behind-the-scenes updates (queue top-up while Auto-DJ adds songs
  ahead) are intentionally unaffected — those correctly still wait for an explicit
  action before taking control back.

## v0.5.22 (2026-09-23)

### Improved: Sonos recovers more gently, and the server log shows what it's actually doing

- **A dropped Sonos stream now recovers with a plain "resume playback" first**, instead
  of jumping straight to rebuilding the whole queue. Rebuilding is still there as a
  fallback if the gentle resume doesn't work within a few tries, but most transient
  hiccups should now resolve silently, with nothing audible and the upcoming queue
  never touched.
- **The server log now shows the actual commands sent to Sonos** — which action, to
  which speaker, with which file or setting — not just summaries of the outcome. This
  was reported as a real gap: the log showed that something happened, but not what was
  actually asked of the device, making anything beyond the most obvious issues hard to
  diagnose. Failures are now logged too, even for commands the player doesn't wait on.
- Confirms directly: Sonos already only receives incremental queue updates (appending
  or jumping to an already-queued track) rather than being rebuilt on every track
  change — that has been true since earlier this week — this closes the one remaining
  case where a full rebuild was used as the very first response instead of a last resort.

## v0.5.21 (2026-09-23)

### Added: search the queue

- **A search box under "Up Next" finds a song already in a large queue** — type an
  artist or title and every match is highlighted in place (a gold marker and
  underlined matched text), while the rest of the queue stays visible and in order.
  The list jumps straight to the first match, so a long Auto-DJ session no longer
  needs to be scrolled through by hand to find and replay a song. Matching ignores
  case and accents. Clicking a highlighted row plays it, same as any other row.
  Desktop/tablet player only for now — see `docs/queue-search.md`.

## v0.5.20 (2026-09-23)

### Fixed: casting to Sonos could go silent indefinitely on a broken file

- **If a track's file had gone missing since the library was last scanned, casting to
  Sonos could get stuck there with no sound and no recovery**, even though later tracks
  were still queued up. The existing recovery for a stalled speaker only re-tried the
  exact same file at the exact same position, which cannot help when the file is
  genuinely gone; it also depended on the browser tab actively trying to play that same
  file, which a backgrounded tab may not reliably keep doing.
- If Sonos reports it has stopped on the expected track and stays that way for 45
  seconds, the player now treats that track as broken and skips to the next one,
  regardless of what the browser tab itself is doing at that moment. The skipped file is
  reported for admin review, the same way any other unplayable file already is.
- This is a best-effort improvement, not a guarantee for every scenario — if the browser
  tab itself is fully suspended by the operating system rather than merely slowed down,
  none of its JavaScript can run to notice or act on the problem. A fix for that case
  would need to live on the server instead and has not been built.

## v0.5.19 (2026-09-23)

### Fixed: a formatting mismatch could falsely hand control of Sonos back to the app

- **The player could wrongly conclude the Sonos app had taken over, freeze its display,
  and restart the track when you pressed Play — while Sonos itself never actually
  stopped or changed anything.** Comparing what Sonos reported it was playing against
  what the player expected sometimes compared two representations of the exact same
  file that happened to be formatted slightly differently (one with a leading slash,
  one without), which a strict comparison read as two different tracks. That falsely
  triggered the "someone else is in control" handling: the progress display stopped
  updating, and pressing Play, which correctly takes control back in a real handover,
  restarted the track because it had nothing accurate to resume from.
- Confirmed directly from a user-supplied browser console log showing the exact
  mismatched pair — the two paths were the same file.
- Both places this comparison happens (during playback, and when the player rebuilds
  its picture of the Sonos queue after a page refresh) now compare the two representations
  fairly.

## v0.5.18 (2026-09-23)

### Fixed: Sonos position tracking drifted over a long Auto-DJ session

- **The player could lose track of which song Sonos was actually playing, the longer
  an Auto-DJ session ran.** The queue is capped at 500 tracks and periodically trims
  older entries from the front to keep it from growing without bound; the player's own
  current-track pointer was correctly adjusted for that each time, but its separate
  bookkeeping of where the Sonos device's queue starts within the player's queue was
  not. Every trim left that bookkeeping a little further out of alignment, and the
  error accumulated. Confirmed live over a long Auto-DJ session: the mismatch had grown
  to roughly 37 positions.
- This is very likely the underlying cause of some of the other Sonos playback issues
  fixed earlier this week, which showed the same kind of symptom (the speaker playing
  something other than what the player expected) without a way to distinguish this
  cause from a timing issue until now.

## v0.5.17 (2026-09-23)

### Fixed: a natural Sonos track advance could still restart the new track, intermittently

- **Two independent ~8-second timers could race each other.** A watchdog added in the
  first round of Sonos fixes (v0.5.12) waits up to 8 seconds after the local player
  reaches the end of a track for Sonos to confirm it moved on, then rebuilds the queue
  if it hasn't — a safety net for when the device genuinely gets stuck. Separately, the
  logic that recognises a device-reported track change holds off for up to 8 seconds
  after every cast, to avoid misreading a freshly-cast track's still-settling status.
  Those two windows are timed from different moments and could overlap: a real,
  correct advance landing inside that second window was silently ignored, leaving
  nothing to stop the watchdog — which then rebuilt the queue on top of a track Sonos
  had already started playing correctly, producing exactly what listeners heard: audio
  restarting from zero a fraction of a second in, with the same jump visible on the
  waveform.
- Before giving up and rebuilding, the watchdog now fetches the device's current state
  one more time and gives it a genuine last chance to be recognised, regardless of that
  settling window. Only rebuilds if the device is still, in fact, stuck.
- Added browser-console logging at each step of this decision (previously only visible,
  incompletely, in the server log), so a future occurrence is diagnosable directly.
- This only affects sessions casting to Sonos on v0.5.12 through v0.5.16; it does not
  affect earlier releases, and is unrelated to the v0.5.15 cede fix or the v0.5.16
  network-recovery fix beyond sharing the same general area of code.

## v0.5.16 (2026-09-23)

### Fixed: network recovery could send unwanted seeks to Sonos and Server Speaker

- **Audible stop/start on a Sonos speaker while casting, with no seek intended.**
  Recovering from a stalled stream — which happens more often while the browser tab
  is in the background, since browsers throttle background tabs and that makes
  buffering stalls more frequent — resumed the player's own internal clock at the
  point it had reached. That resume was treated the same as a deliberate seek and
  was sent straight to the active Sonos speaker as a live position change, which
  this project's own Sonos notes already describe as something that can stall a
  speaker or restart a track. The same applied to the Server Speaker output.
- This is unrelated to yesterday's Sonos cede fix (v0.5.15) — a separate cause
  hitting the same kind of symptom (things happening on the speaker the web
  player did not intend).

## v0.5.15 (2026-09-22)

### Fixed: Sonos cede could seize control back and interrupt live playback

- **Once the Sonos app took control (cede), the web player could silently take it
  back and rebuild the device's live queue from a stale position.** The muted
  local mirror kept resuming itself after a network stall regardless of cede
  state, and once it eventually reached its own end, the player fell through to
  a plain track-advance that pushed a fresh queue to the speaker — interrupting
  whatever was actually playing and replacing the upcoming queue with an old,
  already-played track. Confirmed live: real playback (Pet Shop Boys) was cut
  off and replaced with a song from much earlier in the session, while the
  on-screen progress bar had already frozen and stopped updating.
- The player now treats a cede as inert until the user presses Play again: the
  muted mirror no longer auto-resumes while ceded, and every path that can push
  to the Sonos queue now refuses to act while ceded, regardless of what
  triggered it.
- This is a regression introduced in v0.5.12–v0.5.13's Sonos rework and does not
  affect earlier releases.

## v0.5.14 (2026-09-22)

Real translations for ten languages, and a round of fixes and cleanup across the player and Sonos casting.

### Added: real translations for German, French, Spanish, Italian, Portuguese, Polish, Russian, Chinese, Japanese, Korean
- All 12 languages carried the same set of translation keys, but ten of them were
  almost entirely untranslated English placeholders — only Dutch and English were
  complete. The language picker offered 12 languages and delivered 2.
- Every string is now translated for meaning rather than literally, using the
  wording a native user of a major music app would expect for what the control
  actually does. Product and technical names (Velvet, Sonos, Subsonic, Last.fm,
  ListenBrainz, Discogs, MusicBrainz, BPM, FLAC, ReplayGain, Auto-DJ, and similar)
  are left as-is, matching how the Dutch translation already handles them.

### Fixed
- **Bitrate no longer shows an inflated number.** The queue panel, player bar,
  Playing Now pill and Server Remote showed values like "965000 kbps" — the API
  returns bitrate in bits per second, but the display still appended a kbps label
  to that raw value without converting it.
- **The vinyl Easter egg's tonearm no longer reaches the label while a track is
  still playing.** The needle's sweep overshot the run-out groove.
- **Sonos casting announces the real audio format.** Every stream was announced to
  the speaker as MP3, so FLAC and WAV files were handed to the wrong decoder.
- Routine stream interruptions (skipping, seeking) during Sonos casting no longer
  appear in the server log as errors with a stack trace.

### Changed
- Linting is now a required check in CI.
- Admin: the artist manual-URL preview shows the image's pixel dimensions.
- Developer docs (`docs/dev/todo.md`) audited against the codebase — several
  already-shipped features were marked as unfinished; corrected.

## v0.5.13 (2026-09-21)

Pausing on the Sonos app is reflected in the web player again.

### Fixed
- **Pause or play pressed on the Sonos app now updates the web player immediately.**
  v0.5.12 moved track changes onto live events from the speaker but left play/pause
  handling behind on the slower polling path, and then slowed that path down because
  events were expected to cover it. The player bar could sit there showing playback
  while the speaker was paused. Transport state now travels on the same live events as
  everything else — measured at around a tenth of a second.

## v0.5.12 (2026-09-21)

### Fixed: Sonos casting wiped the queue and restarted every track

- **The upcoming queue no longer disappears while casting.** Every time Sonos moved to the
  next track, Velvet rebuilt the whole Sonos queue from scratch. Because that flushes the
  device queue, the Sonos app lost all upcoming tracks and the current song always showed as
  track 1 of 1. Measured on a real speaker: the queue collapsed from 2 tracks to 1 on a
  single normal track change.
- **Tracks no longer jump back to the start.** The same rebuild restarted the song Sonos had
  already begun playing — you heard roughly a second and a half of the new track, then it
  snapped back to zero. The device now advances on its own and the player just follows it.
- **Skips and track changes are identified exactly.** Which track Sonos is playing is now
  read from the stream URL rather than guessed by comparing title and artist, so a track
  queued twice, or two files with no artist tag, can no longer be mistaken for one another.
- **Next and Previous on the Sonos app are both followed.** Previous was silently ignored
  before, leaving the player bar showing the wrong song.
- **The player recovers after a page refresh.** It rebuilds its picture of the Sonos queue
  from the device instead of waiting for the next manual play.
- **Skipping no longer rebuilds the Sonos queue either.** Picking a track that is already
  queued on the speaker now jumps straight to it, so the queue and its history survive a
  burst of next/previous presses instead of being flushed and rebuilt on every press.
- **Sonos now tells Velvet what it is doing, instead of Velvet asking every 3 seconds.**
  Pauses, skips and track changes made on the Sonos app show up in the player within a
  few hundred milliseconds. Where a speaker cannot reach Velvet directly, it falls back
  to the previous polling behaviour automatically.
- **Small seeks made on the Sonos app are no longer ignored.** Velvet now tells a real
  seek apart from ordinary playback drift, so nudging the position a few seconds on the
  Sonos app is picked up instead of being discarded as noise.
- Long queues are topped up as they play down, without interrupting playback.

## v0.5.11 (2026-09-21)

### Fixed: slow UI behind a reverse proxy and during library scans
- Album art is now cached for a year by browsers and proxies (immutable Cache-Control).
  Cover filenames are content hashes, so browsers and proxies no longer revalidate every cover
  on each folder view. The "no art" fallback image stays `no-store`.
- The scanner's per-file art checks (`get-file`, `get-files-batch`) no longer use synchronous
  filesystem calls on the library. They are async, share one `readdir`/`stat` per album folder
  per scan, and run with bounded concurrency, so browsing stays responsive while a scan runs on
  NFS, Samba/CIFS or Docker bind mounts. Behaviour and `_needsArt` semantics are unchanged.

## v0.5.10 (2026-09-20)

### Fixed: third-party iOS player compatibility
- Media URLs whose library name contains spaces now work when clients correctly
  percent-encode them. This restores streaming from child libraries such as
  `Unidisc 12-inch classics` without changing the existing media URL contract.
- Track metadata now returns bitrate in bits per second, matching the established
  API wire format and restoring correct kbps labels in compatible players.

## v0.5.9 (2026-09-18)

### Security: @simplewebauthn/server 13.3.3 → 14.0.2
- Fixes a moderate (CVSS 5.4) certificate-revocation vulnerability in passkey
  attestation verification (GHSA-2g3p-m8c9-hhwh). No API changes — passkey
  login and registration work unchanged; adds PQC (ML-DSA) passkey support.

### Dependencies (all 7 open Dependabot PRs integrated and verified)
- @simplewebauthn/browser 13.3.0 → 14.0.0
- joi 18.2.8 → 18.2.9, file-type 22.0.2 → 22.1.0, compression 1.8.1 → 1.8.2
- dev: eslint 10.9.1 → 10.10.0, globals 17.11.0 → 17.12.0
- Verified: 216 tests green, lint clean, server boots without errors.

### Fixed: lint error blocking PR CI
- `src/api/dlna-query.js` — un-braced conditional flagged by
  `sonarjs/no-unenclosed-multiline-block` made the CI lint gate fail on every
  pull request; all Dependabot PRs showed red because of it.

## v0.5.8 (2026-09-18)

### Added: Music Assistant support (verified) + setup guide
- Velvet now works as an **Open Subsonic** music source in
  [Music Assistant](https://www.music-assistant.io/) — verified against MA's
  exact client stack (py-opensonic): library sync, empty-query `search3`
  pagination, API-key auth, streaming, cover art, lyrics, similar songs, top
  songs, radio stations, star/unstar, and scrobbling all pass.
- New "Music Assistant" setup section in `docs/subsonic.md` with recommended
  settings and known MA-side limitations.

### Fixed: Subsonic getPlaylists/getPlaylist missing required `created` field
- The Subsonic spec requires `created` on playlist objects; strict clients
  (py-opensonic / Music Assistant) refused to parse Velvet's playlists without
  it. Playlists now carry `created`/`changed` ISO timestamps.
- New `created` column on the `playlists` table (silent migration; existing
  playlists are backfilled once, new playlists record their real creation time).

### Improved: GitHub visibility
- README: new Quick Start (Docker one-liner), Music Assistant / Home Assistant
  listed in integrations and "Plays everywhere".
- Repository topics (20) and description set for discoverability.

## v0.5.7 (2026-09-17)

### Improved: correct HTTP status codes instead of 500 (upstream-inspired hardening)
- Unknown or ungranted vpath/library requests now answer **404** instead of a
  generic 500 "Server Error" (`getVPathInfo` throws `WebError`).
- Admin user management answers **409** when adding a username that already
  exists and **404** for operations on a non-existent user (delete, password,
  Subsonic password, vpaths, access, Last.fm link, and all allow-* toggles).
- Admin file explorer rejects a path containing a NUL byte with **400**.

### Fixed: recursive file listing no longer fails on an unreadable subfolder
- `POST /api/v1/file-explorer/recursive` skips a subfolder it cannot read
  (permission error) and continues, instead of aborting the whole listing
  with a 500.

## v0.5.6 (2026-09-13)

### Fixed: external client scrobbling stopped after playbackReport advertisement
- Tempus, Naviamp, and other OpenSubsonic clients are again directed to the
  classic `scrobble` endpoint, restoring play counts and Last.fm/ListenBrainz
  forwarding for client playback.
- The `reportPlayback` endpoint remains available to explicit callers, but its
  extension is no longer advertised because clients may prefer it while sending
  `ignoreScrobble=true`, which correctly suppresses every scrobble side effect.
- Added regression coverage for the advertised extension set and the classic
  client scrobble path.

## v0.5.5 (2026-09-12)

### Fixed: playback history now follows server-side output
- Server Speaker playback now creates one play-history event when mpv actually
  loads a track and closes it on completion, interruption, or queue clear.
- Sonos casting continues to use the browser's existing wrapped event lifecycle,
  avoiding duplicate history rows while keeping start, pause, skip, and end
  semantics identical to browser playback.
- Playback from the browser, Server Remote, Server Speaker, Sonos, and other
  authenticated clients now contributes to the same user-scoped statistics:
  Recently Played, play counts, History, Wrapped totals, completion and skip
  rates, and Auto-DJ listening history.

### Fixed: DLNA SQL safety tests now exit cleanly
- SQL search and sort helpers now live in a side-effect-free module, so their
  safety tests do not initialize the full DLNA server dependency graph or leave
  the test process waiting after all assertions pass.

### Improved: album art discovery recognises `frente.*` front covers
- Folder cover discovery now treats `frente.jpg`, `frente.jpeg`, and
  `frente.png` like existing `cover.*`, `front.*`, `folder.*`, and `album.*`
  images, so Spanish/Portuguese front-cover filenames do not need to be
  renamed before scanning.
- Album Library filesystem art lookup also recognises `Frente.*` case variants
  and `frente.webp` / `Frente.webp` alongside the existing WebP cover names.
- ZIP/download album-art fallback now checks `frente.*` before generic artwork
  filenames.

### Fixed: Docker admin panel could still show FFmpeg as not ready after update
- The disabled-transcoding startup probe checked only `ffmpeg`, while the admin
  status correctly requires both `ffmpeg` and `ffprobe`. Docker updates with a
  stale or partially mounted binary directory could therefore leave the admin
  panel showing **Not ready** until the user clicked **Verify / Download**.
  The lightweight boot probe now checks both binaries, matching the real
  readiness test.

## v0.5.4 (2026-09-11)

Auto-DJ collaboration intelligence — canonical duo/group names now survive
Last.fm lookup and repeat-artist protection.

### Fixed: Auto-DJ Last.fm lookup split canonical duo names too early
- Similar-artist lookup now queries the full credited artist first, then falls
  back to split parts only when the full name has no usable result. Canonical
  duos/groups such as "Mel & Kim" now reach Last.fm as the artist Last.fm knows
  instead of being split into unrelated solo searches.
- Collaboration tags now keep canonical duo/group names together during
  fallback: "Mel & Kim vs. Frantique" tries "Mel & Kim" before individual
  names, and fallback continues when a Last.fm response has no usable library
  matches.

### Fixed: Auto-DJ artist repeat guard missed collaborations
- The 3-song hard artist floor, 15-song diversity score, and artist-history
  dedup now compare collaboration-aware artist keys instead of only exact full
  credit strings. A pick such as "Eric Prydz & Steve Angello" is now blocked
  immediately after "Eric Prydz", and "Mel & Kim vs. Frantique" overlaps
  "Mel & Kim".

## v0.5.3 (2026-09-09)

### Improved: clearer Auto-DJ design documentation
- README now explains why Auto-DJ fetches a broad candidate pool but commits
  only one next song: every transition is reconsidered from the current track
  instead of freezing a long queue against stale musical context.
- Documented the listener benefits: pairwise continuity, immediately responsive
  settings, honest cooldown history, one-track lookahead for instant NEXT, and
  graceful handling of incomplete metadata.
- Corrected outdated anchor wording: BPM and era use rolling anchors while
  harmonic compatibility follows the currently playing song.
- Added minor client-side presentation refinements.

## v0.5.2 (2026-09-06)

### Fixed: multi-value artist tags collapsed to the first value at scan
- music-metadata pre-splits multi-value artist tags (ID3v2.3 "/" separators,
multiple Vorbis ARTIST comments, NUL-separated v2.4 frames) and the scanner
stored only the first part — "AC/DC" could land in the DB as artist "AC".
- The scanner now detects a split (`common.artists.length > 1`) and restores
the as-written value from the container's native frame (TPE1 / ARTIST / ©ART),
joining genuinely multi-valued frames with ", ". Velvet never splits artist
tags — this keeps the tag as the tagger wrote it.
- Existing mangled rows fix themselves on the next rescan of those files.
- The scanner keeps the single-artist, as-written model while recovering all
  native artist values when a reader exposes a split.
- Artist grouping keys now fold diacritics (`Beyoncé` and `Beyonce` share an
identity) without changing the displayed canonical name or raw tag variants.
- Canonical artist selection is now non-mutating and deterministic for equal
count variants, independent of the runtime locale.
- Artist Library navigation now uses a persisted normalized sort key, keeping
large-library letter and search results stable without changing displayed names.

## v0.5.1 (2026-09-06)

Maintenance — fine-tuning and precision fixes for recent work. If you know,
you know.

## v0.5.0 (2026-09-05)

Velvet keeps secrets — four discoveries hide in plain sight, and this release
adds the fourth. No spoilers here or anywhere.

### Changed
- The interface hides more than it shows: three long-sleeping surprises get a
brand-new sibling. Bring music, watch the corners, tell no one.
- Fixed an artwork alignment issue in Playing Now on systems with reduced
motion enabled (centring no longer depended on the animation running).

## v0.4.29 (2026-09-05)

Diacritic folding in similar-artist matching — accented and unaccented artist
spellings now resolve to the same library artist.

### Improved: Auto-DJ similar-artist name resolution folds diacritics
- `resolveArtistNamesForDJ()` gained a third matching tier: names are folded
via Unicode NFD (accents stripped: é→e, ö→o, ü→u), plus a small map for letters
NFD can't decompose (ø, æ, ß, đ, ł, ð, þ) and typographic punctuation (curly
apostrophes ’ → ', Unicode hyphens ‐ ‑ – — → -).
- Previously, when Last.fm returned "Tiësto" but the library tag said "Tiesto"
(or "André Hazes" vs "Andre Hazes"), the match failed silently and the artist
was dropped from the Auto-DJ similar-artists pool. This library has 409 artists
with non-ASCII names.
- The folded tier is unioned with the exact/normalized tiers, so libraries that
hold both spellings as separate artist rows ("Alizée" and "Alizee") get all
variants merged into one pool.
- Implemented JS-side with a lazily-built folded index over
`artists_normalized` (rebuilt when the artist count changes), since SQLite
cannot fold diacritics natively.

## v0.4.28 (2026-09-05)

Auto-DJ queue-end fixes — NEXT no longer wraps to the first song, and skips are instant.

### Fixed: NEXT on the last queue track wrapped to song #1 with Auto-DJ on
- `Player.next()` checked `repeat === 'all'` before the Auto-DJ branch, so with repeat-all enabled the queue wrapped back to the first track instead of fetching a fresh DJ pick. Auto-DJ now owns the end of the queue — a new DJ song always beats the repeat-all wrap.
- Shuffle is now genuinely inactive while Auto-DJ drives (the UI already said "Shuffle: On — but inactive, Auto-DJ is on", but `next()` still picked a random queue index first).

### Fixed: 5–6 second delay when skipping with Auto-DJ enabled
- The next DJ pick was only prefetched ~25–45 s before a track's natural end, so a manual NEXT earlier in the track had to run the full fetch+score round-trip (Last.fm lookup + 500-candidate batch + scoring) before anything played.
- The prefetch now fires ~2 s after a track starts (when it's the last queue item), so the next DJ song is already queued and a manual skip is an instant queue advance. Applied to both the normal play path and the crossfade/gapless handoff path; the near-end prefetch remains as a backstop.

## v0.4.27 (2026-09-05)

Playing Now scrobble status indicators — real-time Last.fm and ListenBrainz status badges.

### Added: Scrobble status badges in Playing Now view
- Added real-time Last.fm and ListenBrainz scrobble status badges right after the "NOW PLAYING" header in the Playing Now hero section.
- Badges display greyed out when a service is disabled or unlinked, orange when enabled and waiting for the 30-second playback threshold, and green with a checkmark (`✓`) once successfully scrobbled (or red `✗` on failure).
- Status updates automatically when tracks change, after 30 seconds of playback, or when services are connected/disconnected in settings.
- Added i18n keys across all 12 locales (`nl` translated, others English placeholder).

## v0.4.26 (2026-09-03)

Security maintenance release for the `qs` query-string dependency.

### Fixed: two moderate `qs` denial-of-service advisories
- Updated the repository-wide `qs` override from `6.15.2` to patched `6.16.0`.
- Resolves `CVE-2026-82417` / `GHSA-4mjr-xmp4-gh2g` (attacker-controlled `constructor.isBuffer` can cause an uncaught exception during parsing/stringifying) and `CVE-2026-82562` / `GHSA-x5fp-wj9c-mxmx` (bracket-key comma parsing can bypass array limits and cause excessive allocation).
- Regenerated `package-lock.json`; `npm audit --omit=dev --audit-level=moderate` reports zero vulnerabilities and the Docker `npm ci --omit=dev` install path validates successfully.

## v0.4.25 (2026-09-03)

Dependency and Docker release maintenance.

### Updated: dependency and build tooling maintenance
- Merged Dependabot PRs #84–#91: `music-metadata` 11.15.0, `joi` 18.2.5, `@humanfs/node` 0.16.8, `sharp` 0.35.4, `fast-xml-parser` 5.11.1, `axios` 1.20.0, `eslint` 10.9.1, and the Hadolint GitHub Action 3.5.0.
- Updated the Docker publishing workflow through the merged Hadolint maintenance PR; the `v0.4.25` tag publishes the versioned and `latest` Docker images.
- Corrected the dependency lockfile after the first Docker build detected it was behind the merged package requirements; `npm ci --omit=dev` now validates against the release manifests.
- No user-facing feature changes are re-announced here; the Auto-DJ track-length filter, Sonos synchronization fix, and collapsible sidebar shipped in `v0.4.24`.

## v0.4.24 (2026-09-02)

Auto-DJ track-length window — skip short interludes/skits and long DJ mixes/concert rips.

### Added: Auto-DJ track-length filter (minDuration/maxDuration)
- New optional min/max track-length window in the Auto-DJ settings panel, under Filters — two minute fields plus an "include unknown length" toggle.
- Server: `POST /api/v1/db/random-songs` accepts `minDuration`/`maxDuration` (seconds) and `allowUnknownDuration`. Enforced as a hard scope filter (same category as `minRating`) in `_batchRandomSongs()`/`getAllFilesWithMetadata()` — never relaxed, so an over-narrow window 400s rather than silently serving a track outside it.
- Unknown-length tracks (scanner never read a duration) are excluded by default; `allowUnknownDuration: true` lets them ride along — useful on partially-scanned libraries.
- New `idx_files_duration` index so the filter seeks instead of scanning.
- Docs: `docs/API.md`, `docs/API/db_random-songs.md`, `docs/autodj-scoring.md` updated. i18n keys added to all 12 locales (NL translated, others English placeholder).

### Added: Collapsible sidebar (icon-only rail)
- New collapse toggle at the bottom of the sidebar (above Scan Library / Admin Panel / Logout) shrinks the left menu to an icon-only rail (68px) so the main content area gets the full screen width.
- Every nav/footer button already has a native hover tooltip (reuses the existing i18n key via `data-i18n-attr="title"`), so icon meaning is never lost when collapsed.
- Playlists and Smart Playlists sections (user-named entries, not icon-friendly) are hidden entirely in collapsed mode rather than shown as ambiguous icons.
- State persists per-browser via `localStorage` and is restored before first paint (no flash of the expanded sidebar).
- i18n keys added to all 12 locales (NL translated, others English placeholder).

### Fixed: Sonos player bar could freeze on a stale song while a later one was audibly playing
- Root cause: casting pushes a lookahead queue of up to 31 tracks to Sonos in one go (`SONOS_WIN_FWD=30`), so the device gaplessly advances through several tracks entirely on its own whenever it finishes one before the browser's local muted mirror re-pushes a fresh window (mirror can lag — backgrounded/throttled tab, buffering jitter). The poll that watches Sonos's transport state treated *any* `track > 1` report as the user taking control on the Sonos app and froze the web player (paused the mirror, stopped syncing) — leaving the player bar and Now Playing stuck on an old track while Sonos had already moved on naturally.
- Fix: before ceding, compare the title/artist Sonos actually reports against what we queued at that position in our own queue. A match means it's a normal in-window advance — the player now catches up (`Player.playAt()`, re-pushing a fresh window) instead of freezing. Only a genuine mismatch (no corresponding track in our queue) is still treated as external control.

## v0.4.23 (2026-09-01)

WebAuthn / Passkey authentication — sign in without a password using biometrics, security keys or synced passkeys.

### Added: WebAuthn / Passkey login
- New backend (`src/api/auth-passkey.js`) built on `@simplewebauthn/server` v13.
- Six REST endpoints:
  - `POST /api/v1/auth/passkey/auth/options` — generate authentication challenge (public, no token required)
  - `POST /api/v1/auth/passkey/auth/verify` — verify assertion and issue JWT (public)
  - `POST /api/v1/auth/passkey/register/options` — generate registration challenge (requires session)
  - `POST /api/v1/auth/passkey/register/verify` — verify attestation and store credential (requires session)
  - `GET /api/v1/auth/passkey/credentials` — list own passkeys (admin can pass `?username=x`)
  - `DELETE /api/v1/auth/passkey/credentials/:id` — remove a passkey
- Passkey credentials stored in new `passkeys` SQLite table (auto-migrated on boot).
- Challenges stored in-memory with 5-minute TTL; a background sweep clears expired entries.
- `rpId` derived from request hostname; overridable via `passkeys.rpId` in config.

### Added: "Sign in with Passkey" button on login screen
- Button appears automatically when the browser supports WebAuthn.
- Uses discoverable-credential flow — no username required.
- On success, sets `S.token`, `S.username`, `S.vpaths` and calls `showApp()` like the password login.
- Cancelled prompt is silent; other errors are shown inline.

### Added: "User Settings" view (Settings → User Settings)
- New dedicated **User Settings** page, accessible from the sidebar nav (person icon).
- **Change Velvet Password** section — current password + new password + confirm; changes take effect immediately. Uses the new `POST /api/v1/auth/change-password` endpoint (self-service, no admin required).
- **Passkeys** section — lists registered passkeys with name, type (synced / single-device), and date added; "Add Passkey" triggers the browser registration prompt; "Remove" revokes individual passkeys.
- Passkey section only appears when the browser supports WebAuthn.
- First-time passkey nudge: after a successful password login, if the user has no passkeys yet, a 12-second toast appears offering to jump straight to User Settings to set one up.

### Changed: passkeys moved out of Subsonic API view
- The passkey management section was removed from the Subsonic API settings view; it now lives exclusively in User Settings (see above).
- The Subsonic API view remains focused on Subsonic/scrobble configuration.

### Added: Passkey management in Admin UI (Users modal)
- "Passkeys" section in the Reset Password modal lists all passkeys for the selected user.
- Admins can revoke any passkey for any user.
- Passkeys can only be *added* by the user from their own device.

### Added: i18n for all passkey strings (all 12 locales)
- Keys added under `player.passkey.*`, `player.login.signInPasskey`, and `admin.users.passkeys*`.

### Fixed: passkey name is now required before registration
- The "Add Passkey" button is blocked if the name field is empty; an inline error prompts the user to fill it in.
- Placeholder text updated to remove "(optional)" — a name is always required so passkeys are identifiable.
- Login screen passkey button label is centred to match the Sign In button layout.

### New npm dependencies
- **`@simplewebauthn/server` v13** — server-side WebAuthn (registration and authentication verification). Bare-metal installs: run `npm install --only=prod` after `git pull`. Docker users get it automatically in the new image.
- **`@simplewebauthn/browser` v13** — bundled as `webapp/assets/js/lib/simplewebauthn-browser.js`; loaded as a static asset, no extra install step needed.

## v0.4.22 (2026-08-31)

Album track-click mode toggle: choose between "full disc from here" and "single song".

### Added: album track-click mode toggle
- A small **Full disc** toggle now appears next to the hint text below every album's track list.
- **Toggle ON** (default): clicking a track loads the entire disc starting from that track — the classic album-listening experience.
- **Toggle OFF**: clicking a track adds only that single song to the queue.
- The hint text updates live to reflect the current mode.
- Preference is saved in `localStorage` and remembered per user across sessions.
- Works for both regular and CUE-sheet albums.

## v0.4.21 (2026-08-31)

Smarter playlist & queue actions across Albums, Artists, File Explorer and Search.

### Fixed: album track click always plays from that track
- Clicking a track in the Album detail view now always calls `Player.setQueue(disc, trackIndex)` — the whole disc starts from the selected track. Previously, if the queue was non-empty the entire disc was appended instead of playing the chosen track, which was confusing and unexpected.

### Added: ⋯ context menu button per track in Album detail
- Each album track row now has a **⋯** button (visible on hover, always visible on touch) that opens the standard context menu: Add to Queue, Play Next, Add to Playlist, Download, Rate, Go to Artist, Go to Album.

### Added: "Add to Playlist" button in Album header
- Next to **▶ Play** and **+ Add to Queue**, a new **+ Add to Playlist** button bulk-adds the current disc to any existing playlist.

### Added: ⋯ context menu button per song in Artist profile (Songs tab)
- The small `+` button on each song row in the artist Songs tab is replaced by a **⋯** button opening the full context menu (Add to Queue, Play Next, Add to Playlist, Download, Rate…). Works in both the Artist view and the Playing Now library panel.

### Added: "Add to Playlist" button per file in File Explorer
- Indexed audio files now show a playlist icon button alongside the play/queue/download buttons. Clicking it opens the playlist picker for that single file.

### Added: file format + duration in Search track rows
- Track rows in Search results now show the file format and duration (e.g. `FLAC  4:32`) on the right, consistent with the File Explorer.

## v0.4.20 (2026-08-28)

File Explorer and Search: song duration displayed next to file format badge.

### Added: duration next to file-type badge in File Explorer and Search
- Audio files in the File Explorer now show their duration alongside the format label on the right side of each row — e.g. **FLAC&nbsp;&nbsp;&nbsp;4:32**.
- Track rows in Search results (Tracks section) show the same format + duration pair.
- Extension and duration are separated by 24 px of space so they are easy to read at a glance.
- Rows without a DB-indexed duration (e.g. unscanned files) show only the extension, unchanged.

## v0.4.19 (2026-08-26)

Playing Now track info fixes and Docker FFmpeg "Not ready" bug.

### Fixed: Replay Gain shown as "—" in Playing Now track info when only DB measurement exists
- The Track Info panel read `metadata['replaygain-track-db']` (the raw embedded tag) and showed "—" for any track where ReplayGain was measured via the Normalisation Workshop but never written back to the file tags. Now falls back to `s.rg.trackGain` — the best available value using the same priority chain as the playback engine (measured → R128 → tag).

### Fixed: Track Info Replay Gain value differed from the playbar badge
- The playbar badge displays the effective applied gain (`trackGain + rgPreamp`), but Track Info showed only the raw gain, making them appear inconsistent whenever the ReplayGain pre-gain slider was non-zero. Track Info now adds `rgPreamp` so both panels always show the same number.

### Fixed: Track Info Replay Gain not updating after lazy-fetch
- Tracks restored from localStorage start with `rg: null`; the gain value was fetched asynchronously and updated the playbar badge, but the Playing Now panel was never re-rendered afterward. It now re-renders when the lazy-fetch completes.

### Fixed: Admin panel showed FFmpeg as "Not ready" immediately after Docker container start
- `isDownloaded()` returned `lockInit`, which starts `false` and is set `true` only after the async `ensureFfmpeg()` resolves. If the admin panel was opened before that async task completed (common on fast Docker hosts), the status showed "Not ready" even though the bundled binary was present. Fixed by adding a synchronous `fs.existsSync()` fallback: if both `ffmpeg` and `ffprobe` are on disk, `isDownloaded()` now returns `true` immediately regardless of whether the async init has completed.

## v0.4.18 (2026-08-26)

Server reliability: actionable listen-error messages and TLS noise suppression.

### Fixed: unhandled listen() errors crashed silently with no log entry
- `server.on('error')` was missing, so a failed port bind (port in use, permission denied, address unavailable) emitted an unhandled event — the CLI crashed and the log just stopped with no explanation. Now logs an actionable message identifying the cause (`EADDRINUSE`, `EACCES`, `EADDRNOTAVAIL`) with a remediation hint before exiting cleanly.
- On hosts where IPv6 is disabled, the default `::` bind address fails with `EADDRNOTAVAIL`. Velvet now transparently retries once on `0.0.0.0` rather than failing to boot, logging a hint to make `"address": "0.0.0.0"` permanent in the config.

### Fixed: "Client network socket disconnected before secure TLS connection" log spam
- Internet scanners and bots that connect to the HTTPS port and drop before completing the TLS handshake previously surfaced as unhandled errors in journalctl. These are now caught by the new `server.on('error')` handler and logged at `debug` level only — no more noise in the journal.

## v0.4.17 (2026-08-26)

Boot hold: survive disk-full and storage I/O errors without crashing.

### Added: Boot hold — 503 hold page on environmental startup failures
- When Velvet cannot open its SQLite database due to a known environmental problem (disk full, WAL I/O error on network storage, corrupt DB file, missing/unwritable directory, or locked DB), it no longer crashes. Instead it binds the configured port immediately and serves a self-refreshing 503 diagnosis page explaining the problem and the recommended fix.
- Retry every 15 seconds (tunable via `VELVET_BOOT_HOLD_RETRY_MS` environment variable). When the storage problem is resolved Velvet recovers automatically — no manual restart needed.
- API clients (requests with `Accept: application/json` or `x-access-token` header) receive `{ error: "boot-hold", category, message }` with `X-Velvet-Boot-Hold` and `Retry-After` response headers.
- Unclassified failures (migration bugs, code errors) still crash immediately so they remain visible and loud.

## v0.4.16 (2026-08-23)

Fix slow track start / retry loop and wrong format display in Tempus; add two missing Server Speaker endpoints.

### Fixed: Transcoded stream caused 3× retry loop and slow playback start in Tempus
- The CBR `Content-Length` estimate added in v0.4.14 conflicted with `TranscodingMediaSource` (activated via `transcodeOffset` in v0.4.15). That client probes the stream before committing to playback, and since libopus is VBR the actual bytes never matched the estimate — ExoPlayer treated it as a truncated response and retried, adding 4–7 s latency and sometimes requiring a second manual Play press. Removed the `Content-Length` header from transcoded streams entirely; `TranscodingMediaSource` derives duration from the `getSong` `duration` field instead.

### Fixed: Tempus showed "FLAC 800kbps" instead of actual transcode output format
- `buildSong` returned `suffix: 'flac'` and `bitRate: 800` from the source file, so clients displayed the source format even when the server was actively transcoding to Opus. Now populates `transcodedSuffix` and `transcodedContentType` for lossless source formats (flac, wav, aiff, ape, wv, wma, alac…) when transcoding is enabled, advertising the actual output codec (e.g. `opus` / `audio/opus`).

### Added: `POST /api/v1/server-playback/queue/add-many` endpoint
- Documented in the API but not implemented. Now accepts `{ files: [{ filepath, title?, artist?, album?, albumArt?, seekTo?, rgEnabled?, rgMode?, rgPreamp?, rgClip? }] }` and returns `{ indices }`.

### Added: `POST /api/v1/server-playback/play` endpoint
- Documented in the API but not implemented. Convenience shortcut: clear queue, add one file, start playback at index 0. Accepts `{ file: { filepath, ... } }`.

## v0.4.15 (2026-08-22)

Implement `transcodeOffset` OpenSubsonic extension: true seeking in transcoded streams.

### Added: `transcodeOffset` extension (OpenSubsonic v1)
- The `stream` endpoint now accepts the `timeOffset` parameter for music, telling ffmpeg to start encoding from that position via `-ss`. This enables real seeking in transcoded streams — clients no longer have to restart from the beginning and fast-forward.
- `transcodeOffset` is now advertised in `getOpenSubsonicExtensions`. Clients that check for this extension (Tempus uses it via `DynamicMediaSourceFactory` to select `TranscodingMediaSource` instead of `ProgressiveMediaSource`) will automatically use proper seek support.
- `Content-Length` estimate adjusted: accounts for the remaining duration after `timeOffset` so the seekbar remains accurate after a seek.
- The underlying ffmpeg `-ss` support already existed in `pipeTranscodeToRes`; the stream endpoint simply wasn't reading the parameter.

## v0.4.14 (2026-08-22)

Fix three Subsonic transcoding issues affecting Tempus (and similar ExoPlayer-based clients): wrong Opus Content-Type, missing Content-Length on transcoded streams, and bitrate cap at 192k.

### Fixed: Opus transcoded stream sent `Content-Type: audio/ogg` instead of `audio/opus`
- ffmpeg `-f opus` produces a native Opus bitstream, not an OGG container. Sending `audio/ogg` caused ExoPlayer to dispatch the wrong extractor (`OggExtractor` instead of `OpusExtractor`), which could fail to parse the stream entirely. Corrected to `audio/opus`.

### Fixed: Transcoded streams had no `Content-Length`, causing unknown seekbar duration in Tempus
- `pipeTranscodeToRes` pipes ffmpeg stdout directly with no `Content-Length`. ExoPlayer's `ProgressiveMediaSource` uses `Content-Length ÷ bitrate` to derive stream duration when the container doesn't embed it (Opus native doesn't). Without it, `player.getDuration()` returns `C.TIME_UNSET` and Tempus shows no seekbar progress or track length. The server now sets an estimated `Content-Length` (CBR estimate: `ceil(bitrateKbps × 1000/8 × durationSec)`) before piping.

### Fixed: Transcoded bitrate capped at 192k — 256k and 320k now supported
- `_mapMaxBitrateKbps` only stepped down through `[192, 128, 96, 64]`, so a Tempus user configured for 256k or 320k Wi-Fi got silently served at 192k. Both values added to the lookup array and to the `bitrateSet` allowlist in `transcode.js`.

## v0.4.13 (2026-08-22)

Maintenance: bump dependencies — ws 8.21.3, nanoid 6.0.1, eslint 10.8.1, globals 17.11.0, fast-xml-parser 5.11.0, file-type 22.0.2, trivy-action GitHub Action.

### Dependency updates
- `ws` 8.21.1 → 8.21.3 (patch)
- `nanoid` 6.0.0 → 6.0.1 (patch)
- `eslint` 10.8.0 → 10.8.1 (patch, devDep)
- `globals` 17.9.0 → 17.11.0 (minor, devDep)
- `fast-xml-parser` 5.10.1 → 5.11.0 (minor)
- `file-type` 22.0.1 → 22.0.2 (patch)
- `aquasecurity/trivy-action` GitHub Action updated to latest commit

## v0.4.12 (2026-08-21)

Fix: Symfonium library appeared completely empty and tracks were unplayable when `transcode.enabled: true` in Docker. Remove `transcodedSuffix`/`transcodedContentType` from song metadata.

### Fixed: `transcodedSuffix` in song metadata causes Symfonium to route all playback through extension endpoints that fail in Docker
- When transcoding was enabled, every `Child` object in `buildSong` included `transcodedSuffix` and `transcodedContentType` fields. Symfonium uses these fields to decide whether to use the `getTranscodeDecision`/`getTranscodeStream` extension flow — regardless of whether the `transcoding` extension is advertised. In Docker environments, `getTranscodeStream` fails due to file path differences, causing Symfonium to report "no media to play" for every track. The Albums/Artists views appeared completely empty because Symfonium considers tracks with no playable stream as non-existent in those views; folder browsing showed them but playback failed.
- These fields are removed. The `stream` endpoint already correctly handles `format` and `maxBitRate` parameters for all clients — Symfonium and Tempus both work via the legacy transcoding params without needing metadata hints. The `getTranscodeDecision` and `getTranscodeStream` endpoints remain available.

## v0.4.11 (2026-08-21)

Fix: `bitRate` in song metadata incorrectly showed the transcoded target bitrate instead of the source file's actual bitrate, causing clients to display the wrong bitrate when playing in passthrough mode (e.g. on Wi-Fi).

### Fixed: `bitRate` field overwritten with transcoded bitrate
- v0.4.6 changed `buildSong` to replace `bitRate` with the configured transcode default (e.g. 192) when `transcodedSuffix` was set. Per the OpenSubsonic spec, `bitRate` is the source file's bitrate — not the transcoded stream's bitrate. Overwriting it caused clients like Tempus to show "192 kbps" for a FLAC file even when it was being direct-played on Wi-Fi at full bitrate. The source bitrate is now preserved; `transcodedSuffix` and `transcodedContentType` remain as the correct spec-defined indicators that transcoding is available.

## v0.4.10 (2026-08-20)

Fix: stop advertising the `transcoding` OpenSubsonic extension — clients with partial implementations (e.g. `getTranscodeDecision` but not `getTranscodeStream`) were falling back to `stream?format=raw` when they received `canDirectPlay:false`, defeating transcoding entirely.

### Fixed: `transcoding` extension advertisement breaks transcoding for partially-compliant clients
- When Velvet advertised `transcoding v1` in `getOpenSubsonicExtensions`, clients like Tempus and Symfonium switched from the proven legacy `stream?format=X&maxBitRate=Y` flow to the newer `getTranscodeDecision`/`getTranscodeStream` extension flow (Dec 2025 spec). Clients that implement `getTranscodeDecision` but do not implement `getTranscodeStream` had no path to transcode: they received `canDirectPlay:false` and called `stream?format=raw` as a fallback — passthrough — instead of transcoding.
- The extension advertisement is now removed. Clients fall back to the well-established legacy params (`format`, `maxBitRate`) on the `stream` endpoint, which work correctly for all clients. The `getTranscodeDecision` and `getTranscodeStream` endpoints remain fully functional for any client that calls them independently of the extension advertisement.

## v0.4.9 (2026-08-20)

Fix two regressions from v0.4.7–v0.4.8 that broke transcoding and made the Symfonium library appear empty.

### Fixed: `getTranscodeDecision` could return `canDirectPlay:false` AND `canTranscode:false` simultaneously
- v0.4.7 introduced a check that blocked direct play when `maxAudioBitrate` was exceeded (e.g. a FLAC at 800 kbps with `maxAudioBitrate:192000` set). This is correct when transcoding is available as an alternative — but when Velvet's transcoding is disabled, the result was `canDirectPlay:false AND canTranscode:false`. Clients such as Symfonium interpret this as the file being unplayable, so the entire library appeared empty.
- Fix: the `maxAudioBitrate` bitrate cap now only blocks direct play when transcoding is actually enabled (i.e. there is a working alternative). When transcoding is disabled, `canDirectPlay` falls back to the container-format check only — the client will direct-play regardless of bitrate, which is the only option available.

### Fixed: `setup()` calling full `init()` unconditionally could interfere with existing FFmpeg binary
- v0.4.8 changed `setup()` to call the full `init()` (which runs `ensureFfmpeg()` and may trigger a download or upgrade check) regardless of whether transcoding was enabled. This could interfere with an already-working ffmpeg installation in Docker environments.
- Restored the v0.4.7 behaviour: full `init()` only runs when `transcode.enabled:true`. When disabled, a lightweight file-existence probe is used instead — enough to set `lockInit=true` and display "Ready" in the admin panel without touching the binary.

## v0.4.8 (2026-08-20)

Fix: transcoding admin panel shows "Not ready" even when FFmpeg is already installed (e.g. in Docker).

### Fixed: FFmpeg status always "Not ready" until user clicks Verify/Download
- The server only probed for the FFmpeg binary at startup when `transcode.enabled` was `true`. With transcoding disabled (the default), the binary was never verified, so `isDownloaded()` returned `false` and the admin panel showed "Not ready" — even though the binary was pre-bundled and fully present on disk (as in Docker). The user had to manually click "Verify / Download" to correct the display.
- The fix: the binary probe now always runs on startup, regardless of the `enabled` flag. If FFmpeg is present, `lockInit` is set to `true` immediately, and the admin panel shows "Ready" as soon as it opens. If the binary is absent, `lockInit` stays `false` as before.

## v0.4.7 (2026-08-20)

Fix `getTranscodeDecision` ignoring `maxAudioBitrate` — Symfonium was getting `canDirectPlay: true` for FLAC files even when the bitrate cap was set to 192 kbps, causing it to request `format=raw` (passthrough) instead of a transcoded stream.

### Fixed: `getTranscodeDecision` does not enforce `maxAudioBitrate`
- The `ClientInfo` body from Symfonium (and other clients) includes a `maxAudioBitrate` field (in bits/sec) that caps what the client is willing to direct-play. The previous implementation only checked whether the source container/format was listed in `directPlayProfiles`, but completely ignored this bitrate ceiling. A FLAC file at 800 kbps would return `canDirectPlay: true` even when `maxAudioBitrate: 192000` was set — so Symfonium correctly obeyed and called `stream?format=raw`, playing the original file unmodified.
- The fix: if `sourceBitrate * 1000 > maxAudioBitrate`, `canDirectPlay` is forced to `false` and `AudioBitrateNotAllowed` is added to `transcodeReason`. Symfonium will now receive `canDirectPlay: false` / `canTranscode: true` and will call `getTranscodeStream` instead.

## v0.4.6 (2026-08-20)

Transcoding diagnostic logging and bitrate display fix for Subsonic clients.

### Fixed: `bitRate` in song metadata shows source bitrate instead of transcoded bitrate
- When transcoding is enabled, `Child` objects (used by `getSong`, `getAlbum`, `search3`, etc.) now report `bitRate` as the configured transcoded target bitrate (e.g. 192) instead of the source file's bitrate (e.g. 800 for FLAC). This fixes clients such as Tempus that correctly detected the `transcodedSuffix` but displayed the wrong bitrate.

### Added: stream transcoding decision logged for Docker diagnostics
- Every `/rest/stream` call that triggers a transcode now logs: `[SUBSONIC] stream TRANSCODE flac→opus@192k src="Artist - Title" client=Symfonium`. Calls that pass through (transcoding disabled, `format=raw`, or no transcode params sent) log the reason when the client did send `format`/`maxBitRate` params. This makes it straightforward to confirm in `docker logs` whether a client's transcoding configuration is actually reaching Velvet and whether the transcode path is being taken.
- `getTranscodeStream` also logs the codec, bitrate, and offset for each transcoded stream it serves.

## v0.4.5 (2026-08-20)

Full OpenSubsonic transcoding compliance. The `stream` endpoint now honours `maxBitRate` and `format` parameters; song metadata includes `transcodedSuffix`/`transcodedContentType`; and the `getTranscodeDecision` + `getTranscodeStream` extension endpoints are implemented.

### Subsonic: honour `maxBitRate` and `format` in stream
- `GET /rest/stream` and `/rest/download` previously ignored the `maxBitRate` (kbps cap) and `format` (target codec) parameters — files were always served as-is. Clients such as Symfonium that configured transcoding received the original FLAC even though they requested, say, 320 kbps MP3. These params are now fully honoured when transcoding is enabled in Velvet's config.
- Supported target codecs: `mp3`, `opus`, `aac`. `format=raw` forces passthrough regardless of the bitrate cap.
- `maxBitRate` maps to the nearest supported bitrate (64/96/128/192 kbps) without exceeding the cap.

### Subsonic: `transcodedSuffix` / `transcodedContentType` in song metadata
- When transcoding is enabled, `Child` (song) objects in `getSong`, `getAlbum`, `search3`, etc. now include `transcodedSuffix` and `transcodedContentType` fields, matching the OpenSubsonic spec. Clients can use these to show the actual format that will be streamed (e.g., "OPUS" for a FLAC source) rather than the source file extension.

### Subsonic: `getTranscodeDecision` extension endpoint (POST)
- New OpenSubsonic extension endpoint. Accepts a `ClientInfo` JSON body with `directPlayProfiles`, `transcodingProfiles`, and bitrate limits. Returns a `transcodeDecision` with `canDirectPlay`, `canTranscode`, `sourceStream` details, `transcodeStream` details, and an opaque `transcodeParams` token.

### Subsonic: `getTranscodeStream` extension endpoint
- Companion to `getTranscodeDecision`. Accepts the opaque `transcodeParams` token and pipes the audio through Velvet's transcode engine at the negotiated codec and bitrate. Supports an `offset` parameter for mid-track start.

### Subsonic: `transcoding` listed in `getOpenSubsonicExtensions`
- The `transcoding` extension (`versions: [1]`) is now advertised. Clients that support the Dec-2025 OpenSubsonic transcoding extension spec will detect it and use `getTranscodeDecision` + `getTranscodeStream` instead of the legacy `maxBitRate`/`format` params.

## v0.4.4 (2026-08-19)

Two fixes: Essentia BPM/key analysis now auto-starts after scan (was never triggered), and the Transcoding admin panel now shows readable status instead of raw true/false.

### Fixed: Essentia BPM/key auto-start missing from post-scan pipeline
- After a library scan finished, AcoustID fingerprinting, ReplayGain, and AcousticBrainz lookups were all queued automatically — but Essentia (local BPM + musical key analysis) was never started. It could only be launched manually from the Admin UI. The missing `_tryEssentiaAutoStart` hook is now registered with `onEveryScanEnd`, using the same pattern as the other workers: 90 s boot delay (to let AcoustID and RG settle first), deferred start if a scan is still in progress, and a < 500 file threshold to avoid auto-starting on very large libraries where an admin decision is more appropriate.

### Fixed: Transcoding admin panel showed raw `true`/`false` for FFmpeg status
- The "FFmpeg Downloaded" row displayed the raw boolean value from the server, which users interpreted as a config flag they needed to manually set. It now shows **Ready** / **Not ready** (NL: Gereed / Niet gereed). The "Download" button is also relabelled to "Verify / Download" to clarify that in Docker the binary is pre-installed and the action simply verifies it rather than fetching it from the internet.

## v0.4.3 (2026-08-17)

Bugfix: multi-word search queries (e.g. an artist name plus part of the title) still queued songs without a duration, even after the v0.4.1 fix.

### Fixed: cross-field search results still missing duration
- The v0.4.1 fix patched the single-column search helper (`searchByX()`), but multi-word queries — where the title and artist words match in different database columns, e.g. searching "Rock the Box Sylvester" — go through a separate cross-field search path (`_crossFieldSearch()`) that builds its own result objects independently. That path still didn't include `duration`, so a very common real-world "artist + title" search still queued songs without a playtime shown. `duration` is now included there too.

## v0.4.2 (2026-08-17)

Velvet TV (Tizen): File Explorer and an on-screen app version so you can confirm a side-loaded update actually installed.

### New: File Explorer on Velvet TV
- Added a **Files** tab (side menu + Home tile) that browses the library's raw folder structure via the same `POST /api/v1/file-explorer` endpoint the web player uses. Drilling into a folder shows sub-folders and playable tracks together; the breadcrumb trail is focusable so you can jump back to any parent folder directly instead of pressing Back repeatedly. Selecting a track queues every playable file in that folder and starts playback from the one picked.

### New: app version shown on the Velvet TV sign-in screen
- The sign-in screen now shows the installed app version (e.g. `v0.4.2`), stamped from `package.json` at build time in both `index.html` and `config.xml`. Since Tizen widgets are side-loaded rather than auto-updated through a store, this makes it easy to confirm a freshly side-loaded `.wgt` actually replaced the previous install.

## v0.4.1 (2026-08-16)

Bugfix: songs added to the queue from search results now show their playtime like everywhere else.

### Fixed: search results missing duration in the queue
- Adding a song to the queue from the search view showed no playtime next to it, while every other queue entry (albums, artists, playlists) displayed its duration normally. `searchByX()` (backing `POST /api/v1/db/search` title/files categories) only returned `{name, filepath, album_art_file}` per row, dropping `duration` even though the underlying DB row has it. Search results now carry `duration` through the API response and into the queued song objects.

## v0.4.0 (2026-08-14)

Auto-DJ redesign: hard-filter fallback chain replaced with soft/weighted batch scoring, plus a hard artist-repeat floor and a playback-stall fix that could silently halt Auto-DJ mid-session.

### Auto-DJ — soft-scoring architecture (replaces the tiered hard-filter fallback chain)
- **Complete redesign of how the next Auto-DJ song is chosen.** The old model applied hard filters (BPM window, harmonic/key match, genre group, similar-artist list) and escalated through an ever-growing chain of fallback tiers whenever a combination proved too restrictive for a real library. It's replaced with a single soft-scoring model: fetch a broad batch of candidates (`POST /api/v1/db/random-songs` with `returnAll: true`), score every one on similar-artist rank, BPM continuity, genre compatibility, harmonic (Camelot) mixing, year/era continuity and artist diversity, and always queue the single highest-scoring song. Nothing except collection/path scope, minimum rating, and the keyword filter can exclude a candidate outright anymore — every other signal only nudges the score up or down. See `docs/autodj-scoring.md` for the full design.
- **Fixed: a well-tagged song from a thinly-represented similar artist could statistically never reach the scoring stage.** When a similar-artist list is active, artists with a large catalogue in the library crowded out the rest once the combined candidate pool was randomly cut down to size. The batch is now sampled per-artist first (up to 10 songs per similar artist) before the overall cap, so every similar artist gets a fair shot at being scored.
- **Fixed: the same artist could repeat within just a few songs.** The server's cooldown fallback can legitimately drop the artist-cooldown constraint entirely when the similar-artist pool is too narrow to satisfy both filters at once. Auto-DJ now also enforces a hard client-side floor — the last 3 played artists are never eligible for the next pick, regardless of what the server returns — on top of the existing 15-song soft diversity window.
- **Fixed: Auto-DJ could silently stop advancing mid-session while the current song kept playing to completion on Sonos.** The browser's local (muted) audio element drives both the waveform and the "song ended → next song" trigger, but only recovered from network stalls on the `stalled` event. A slow buffer underrun — the far more common real-world case — fires `waiting` instead, which had no recovery handler at all, so the element could hang indefinitely with no next song ever queued. `waiting` now triggers the same stall-recovery path as `stalled`.

## v0.3.22 (2026-08-11)

Auto-DJ scoring engine + Samsung TV parity: weighted candidate scoring, year/era continuity, smarter fallback chain, and the Tizen app now runs the same engine.

### Auto-DJ — weighted scoring engine, year/era continuity, smarter fallback
- **New scoring engine.** Instead of accepting the first candidate the server returns, Auto-DJ now requests up to 5 candidates and scores each one — harmonic (Camelot) fit 25%, genre compatibility 15%, Last.fm similarity rank 20%, BPM proximity 20%, year/era proximity 10%, artist diversity 10% — and queues the best-scoring unblocked song. A genre compatibility matrix (e.g. electronic↔disco 0.7, electronic↔hard 0.05) replaces the old binary same/different genre check.
- **New: year/era continuity.** A rolling average of the last 8 DJ-picked years (like the existing BPM anchor) now nudges each pick toward a coherent era, preventing the similar-artist "random walk" from drifting from 2005 to 2023 over a dozen songs with nothing to notice or correct it.
- **Fixed: BPM/harmonic anchors could be seeded from a manually-played song.** If you were listening to a slow ballad and switched on Auto-DJ, the first DJ pick used to lock the whole session's BPM window to that song's tempo, often exhausting the similar-artist pool immediately. The rolling anchor now only ever updates from actual DJ-picked songs — the first pick after enabling Auto-DJ is unconstrained and lets the artist/genre/harmonic signals guide it instead.
- **Fixed: tier-3 "free pick" fallback could still violate the artist keyword filter or jump hard↔soft genre groups.** It now retries up to 3 times and validates each candidate against those two guards before accepting it.
- **Fixed: the genre-escape fallback (used when a genre run gets stuck) could return a candidate that was itself blocked.** It's now validated the same way as every other candidate; if blocked, the original pick is kept instead.
- **Fixed: the artist-cooldown list sent to the server could grow up to 500 entries.** On smaller libraries this caused the server to exhaust the entire catalog and silently drop the cooldown constraint. Only the most recent 15 artists (the actual cooldown window) are sent now.
- **Improved Last.fm similar-artist matching** for compound artist names (`"A & B"`, `"A vs. B"`, `"A pres. B"`, `"A x B"`) — each part is tried individually until one returns results, and each result now carries its Last.fm rank (used by the new scoring engine) instead of an unordered list.

### Velvet TV — Samsung Tizen app: Auto-DJ parity
- **The TV app's Auto-DJ now uses the same scoring/continuity engine as the web player** — similar-artist matching, BPM continuity, harmonic (Camelot) mixing, year/era continuity, artist diversity, and the same 3-tier fallback chain (similar+BPM+key → library-wide BPM+key → free pick). Since the TV has no settings screen, these all run with fixed sensible defaults rather than user-configurable options — there was previously no way to expose them there. The keyword and genre whitelist/blacklist filters remain web/desktop-only, since those inherently need a list-editing UI the remote doesn't have.

## v0.3.21 (2026-08-10)

Maintenance release: waveform cache refresh, visualizer graceful fallback, Subsonic large-queue position fix, deterministic album sort order.

## v0.3.20 (2026-08-09)

### Velvet TV — Samsung Tizen app: album feature parity + shareable build
- **Albums on the TV now match the web UI.** CUE-sheet albums (single-file FLAC+CUE) are split into their individual tracks — selecting a track seeks to its start and stops cleanly at the track boundary, auto-advancing to the next. Multi-disc sets are grouped under disc headers ("CD 1", "Disc 2", …), each album shows year • track count • total duration, and the currently playing track is highlighted.
- **A–Z quick-jump strip** added to the Albums view: press Right from the grid, pick a letter with Up/Down, press OK to jump straight to the first album for that letter. Only letters that have albums are shown (digits/symbols group under `#`). Fixed the D-pad visibility check so `position: fixed` controls are reachable by the remote.
- **New public, credential-free widget build** — `npm run build:tizen:dist` produces `dist/velvet-tv-<version>.wgt` with no server URL or login baked in, safe to attach to a GitHub release. `npm run release` now builds and uploads this clean widget automatically, with a safety net that aborts if the package ever appears to contain credentials.
- **Docs:** added `docs/tizen-tv.md` (install via Apps2Samsung, remote/media-key reference, album features, build modes, troubleshooting) and a dedicated TV-app release note.

## v0.3.19 (2026-08-05)

- Improved Auto-DJ: fixed a case where the DJ could get stuck repeating untagged tracks when the artist cooldown covered all artists in the active library.
- Fixed: admin API returned the wrong HTTP status code when a non-admin user accessed admin routes.
- Fixed: admin panel loaders no longer hang on a permanent spinner when a network request fails.

## v0.3.18 (2026-08-01)

- Added performance improvements.

## v0.3.17 (2026-08-01)

- Added optimalisations.

## v0.3.16 (2026-08-01)

### OpenSubsonic `reportPlayback` scrobble fix
- **Fixed: scrobbles from OpenSubsonic clients (e.g. Naviamp) were silently discarded.** The `reportPlayback` extension (OpenSubsonic v1, finalised March 2026) uses `state=stopped` as the terminal playback event that servers should use to trigger a scrobble. Our implementation only fired on `state=completed`, a value that does not exist in the spec — so every track played via a compliant client was counted as not-scrobbled.
- **Fix:** the handler now correctly treats `stopped` as the scrobble trigger. Before scrobbling, a listen-threshold check is applied: the user must have listened to at least 50% of the track **or** 4 minutes, whichever is shorter (matching the Last.fm / ListenBrainz minimum). Position is taken from the `positionMs` parameter; if zero, elapsed time is estimated from the internal now-playing store.
- The `starting` state (spec-correct name) is now also accepted alongside the old `started` alias for now-playing tracking.
- Clients that still send `state=completed` (older behaviour) continue to work unchanged — scrobble fires unconditionally as before.
- `ignoreScrobble=true` is honoured on `stopped` just as it was on `completed`.
- Tracks skipped in under 30 seconds are never scrobbled regardless of position.

## v0.3.15 (2026-08-01)

### Playlist drag-to-reorder
- **New:** songs in a saved playlist can now be dragged to a new position. Hover over a song to reveal the grip handle (⠿) on the right side — drag it up or down to reorder. The new order is saved to the server immediately.
- A `sort_order` column is added to the playlist database table on first start (silent migration, no data loss). Existing playlists keep their current insertion order until a reorder is performed.
- New API endpoint: `POST /api/v1/playlist/reorder` — accepts `{ playlistname, ids[] }`.

### Scrolling song title fix
- **Fixed:** long song titles that use the marquee animation were showing a truncated version (ending in "…") while scrolling, because the title container had `overflow: hidden; text-overflow: ellipsis` applied before the scroll happened. The full title now scrolls correctly.

### Dependencies
- Bumped all 12 pending Dependabot PRs: helmet 8.3.0, nanoid 6.0.0, ws 8.21.1, eslint-plugin-sonarjs 4.2.0, brace-expansion 5.0.7→5.0.9, fast-xml-parser 5.10.1, axios 1.19.0, music-metadata 11.14.0, eslint 10.8.0, globals 17.8.0, actions/setup-node v7, trivy-action (latest).
- **Security:** `npm audit fix` resolved a high-severity brace-expansion DoS (unbounded expansion → OOM) and a low-severity body-parser DoS (invalid limit silently disabling size enforcement). Zero vulnerabilities.

## v0.3.14 (2026-07-10)

### Cross-device queue sync — always-visible tab fix
- **Fixed: returning to a paused device after playing on another machine kept the stale queue** instead of pulling the updated one from the server. The queue sync relied entirely on the `visibilitychange` event (tab hidden → visible), but if the Velvet tab was always visible (desktop that was never minimised or locked), that event never fired — leaving the old queue in place indefinitely.
- **Fix:** added a 2-minute background interval that runs only while audio is paused. It fetches the server settings, applies the same cross-device browser-identity check (`browserId`) as the existing `visibilitychange` handler, and calls `restoreQueue` if the DB queue was saved by a different device and differs from localStorage. The interval shares the `_lastVisRefresh` throttle so the two code paths never double-sync.

## v0.3.13 (2026-07-10)

### Admin panel — non-admin users blocked from HTML page
- **Fixed: any authenticated user could load the admin panel HTML page** (`/admin`, `/admin/index.html`) even without `admin: true` in their config. The route guard in `server.js` only verified the JWT was valid (user logged in) but never checked the admin flag. Non-admin users are now redirected to `/` immediately — they never see the admin UI.
- Admin API endpoints already required `admin: true` and were unaffected; this closes the HTML-access gap.

### Child-only vpath access fix
- **Fixed: users restricted to a child vpath (e.g. "12-inches") can now browse and play music.** Previously, any user whose `vpaths` list contained only child vpaths — sub-folders of a root vpath — received empty results everywhere and could not play files at all.
- **Root cause:** files are indexed in the database under the ROOT vpath (e.g. `Music`). All DB queries, media access checks, and metadata lookups used the user's strict vpath list, so queries for `WHERE vpath IN ('12-inches')` returned zero rows.
- **Auth layer:** middleware now computes `req.user.dbVpaths` — the user's strict list expanded with any parent root vpaths needed for DB queries. The original `req.user.vpaths` is unchanged and still used for all access-control checks.
- **playlist/getall (`/api/v1/ping`):** `vpathMetaData` now correctly reports `parentVpath` and `filepathPrefix` for child-only users, so the client knows to query the parent root.
- **Media access:** child-only users can stream files via the parent root's Express static mount, but only within their allowed filesystem prefix.
- **vpath.js:** `getVPathInfo` now permits access to parent-root filepaths that fall within a user's child vpath prefix, instead of always throwing.
- **DB queries (`db.js`):** all ~25 query endpoints (artists, albums, songs, search, random, home, rated, recently played, etc.) use `userDbVpaths(req.user)` which returns `dbVpaths` when present.
- **Artists menu:** `getArtists`, `getArtistHomeStats`, `getArtistsByLetter` accept `includeFilepathPrefixes` and filter to only artists with files in the user's allowed sub-folder prefix.
- **Albums menu:** `/api/v1/albums/browse` filters its shared cache per-user so child-only users with no `albumsOnly` vpath see zero albums (correct — they have no albums folder configured).
- **Genres and Decades menus:** `getGenres`, `getDecades`, `getSongsByDecade`, `getAlbumsByDecade`, `getSongsByGenreRaw`, `getAlbumsByGenre` all accept `includeFilepathPrefixes`; every endpoint in db.js passes `computeChildInclusions(req.user)`.

## v0.3.12 (2026-07-08)

### Search — artist tracks shortcut
- **New: tracks icon on artist search results** — each artist row in the Search view shows a hover-reveal list icon on the right. Clicking it opens a flat track list (all songs by that artist, matched by metadata tags) with Play All and Append All. Back returns to search.
- Clicking the artist name itself still opens the full artist profile (albums, bio) — no existing behaviour changed.
- Track list uses `POST /api/v1/db/artist-folder-songs` with all artist name variants from the search response, respecting audiobook and albums-only vpath filters.

## v0.3.11 (2026-07-08)

### Starred — smart queue append
- **New: "Append songs" bar in the Starred view** — a compact row of star-threshold buttons (★ through ★★★★★) sits above the song list. Click any button to append all songs matching the selected rating filter to the queue instantly.
- **Hidden operator toggle**: the operator symbol (≥ by default) is clickable and cycles through three modes — **≥** (at or above), **=** (exactly), **≤** (at or below). The symbol highlights in the accent colour when a non-default mode is active.
- Fully localised across all 12 languages.

## v0.3.10 (2026-07-07)

### OpenSubsonic API — Full Compliance
- **API Key authentication** (`apiKeyAuth` extension): generate per-user API keys in Admin → Users → Password modal. Keys authenticate via `?apiKey=<key>` — no username or password needed. Keys do not expire; admins can list and revoke them individually. New DB table `subsonic_api_keys`.
- **`tokenInfo` endpoint**: returns `{ username, authMethod }` for the current session.
- **`startScan` / `getScanStatus`**: admin-only rescan trigger; `getScanStatus` now returns live data — real `scanning` boolean and total files scanned.
- **`reportPlayback`** (`playbackReport` extension): accepts `state: started/playing/paused/completed` + `positionMs`. Triggers scrobble on `completed`.
- **`getLyricsBySongId`** (`songLyrics` extension): reads embedded lyrics on demand — USLT, Vorbis `LYRICS`, synced SYLT. Results cached per content hash.
- **`getSimilarSongs` / `getSimilarSongs2` / `getTopSongs`**: wired to Last.fm, matched against local library.
- **`search` v1**: legacy endpoint now registered (delegates to search2).
- **`getCoverArt ?size=`**: now scales to any requested size (92 / 256 / custom tiers).
- **Auth error codes 41/42/43**: conflicting/unsupported auth combinations return proper OpenSubsonic codes.
- **`getOpenSubsonicExtensions`**: now advertises `apiKeyAuth`, `songLyrics`, `playbackReport`.

### Dependencies
- Bumped `nanoid` 5.1.11 → 5.1.16 (random pool corruption fix, forever-loop fix).

## v0.3.9 (2026-07-07)

### Navigation
- **Fixed: "Your Stats" missing from the sidebar** — the listening-habits view (top artists, total play time, fun facts, unplayed gems) was fully implemented but had no nav button. It now appears under **History & Stats** in the left sidebar.

## v0.3.8 (2026-07-07)

### AcoustID — diagnostics & error handling
- **Fixed: invalid API key now aborts the worker immediately** with a clear log message instead of silently marking every file as `error` (previously caused 138k error rows for users with a wrong key).
- **Improved logging**: per-file outcomes (found/not_found/API errors/fpcalc failures) are now written to the server log, making it possible to diagnose connectivity and key issues from `docker logs`.
- **API link added to Admin UI**: the "register a free key" hint in the AcoustID settings panel is now a clickable link to `acoustid.org/new-application`.

### Player — Now Playing modal
- **New: technical metadata line** above the star rating — shows format, bitrate, sample rate, and channel count (e.g. `FLAC · 1 411 kbps · 44.1 kHz · Stereo`).

### UI
- Removed "AI slop" wording from the login page tagline across all 12 locale files.

## v0.3.7 (2026-07-06)

### AcoustID & Normalisation — Worker lifecycle fix
- **Fixed: AcoustID and ReplayGain workers now stop automatically** when all files have been processed. Previously both workers would idle indefinitely in a 60-second poll loop even after completing their queue, causing them to appear perpetually "running" in the Admin panel.
- **Fixed: stuck-at-99% progress** — AcoustID rows left as `pending` by a previous server crash were never cleared for users who did not manually restart the worker. The DB startup migration now resets these on every server start, unlocking the remaining percentage.

### UI
- Removed "AI slop" wording from the login page tagline across all 12 locale files.

## v0.3.6 (2026-07-04)

### Player — Lyrics Button
- **New: Lyrics button in the player control bar** — a dedicated lyrics icon sits between the visualizer (eye) and queue buttons. Clicking it opens the lyrics view directly, without having to go through the Now Playing modal first.

## v0.3.5 (2026-06-28)

### Album Art — Scanner
- **Fixed: `front.jpg` and `folder.jpg` now correctly used as album art** when embedded audio tags contain only artist-type pictures (artist photo, band logo, etc.). Previously the scanner would pick the first embedded picture regardless of type, so a track with an artist photo in its tags would be stored with that as its `aaFile` — and `front.jpg` / `folder.jpg` in the same folder was silently ignored. The new `chooseEmbeddedAlbumArt()` helper filters out artist-typed pictures and prefers the Front Cover type; if only artist photos are embedded (or none at all), it falls through to folder art (`front.jpg`, `folder.jpg`, `cover.jpg`, etc.).

### BPM / Key Analysis
- **Fixed: Wasm memory leak in Essentia BPM/key worker** — `RhythmExtractor2013` and `KeyExtractor` vectors are now freed in `finally` blocks after each analysis, preventing steady memory growth during large library scans.

## v0.3.4 (2026-06-24)

### Album Art
- **Save as folder cover**: after embedding art from Discogs, Deezer, iTunes, or a URL in the Now Playing modal, the art image shows a 📁 badge. Clicking it prompts "Save as cover.jpg in the album folder?" — writing a properly sized JPEG and updating the folder-cover DB record for all tracks in that album.

### Performance & Storage
- **DB-first queue**: localStorage queue window reduced from 600 songs to 25 songs (current ±12). The full queue (up to 5 000 songs, up from 2 000) lives in the database and is lazy-loaded into memory 3 seconds after boot — the player is immediately usable while the rest expands silently.
- **New `GET /api/v1/queue` endpoint**: dedicated lightweight fetch for the full saved queue. The client calls this for the lazy-load expansion and cross-browser restore (Subsonic play-queue API is unchanged).
- **Cross-browser queue continuity**: when opening Velvet in a new browser with no localStorage, the full queue is fetched from the DB on first load instead of starting empty.
- **Audiobook resume positions synced to DB**: `_saveBookPosition` now pushes positions to `user_settings.prefs` so resume positions survive across devices and browsers.

---

## v0.3.3 (2026-06-23)

Genre Enricher fixes, Playing Now performance, per-disc cover art, and BM25 search.

### Genre Enricher
- **Apply Consensus and Apply Majority now report distinct artists updated** instead of the raw row count, giving a more meaningful number in the confirmation toast.
- **Majority apply now handles all three two-source combinations** (Last.fm + MB, Last.fm + Discogs, MB + Discogs) correctly — previously only fully-enriched rows were candidates.
- **Removed the consistency reset pass** that was resetting partially-enriched artists on every run and forcing unnecessary re-fetches from Last.fm, MusicBrainz, and Discogs.

### Playing Now
- **Artist songs now appear immediately** on the Playing Now page; the album library panel fills in progressively while songs are already visible.
- **Album library pre-fetched at boot** (4-second delay) so repeat visits to Playing Now are instant — no waiting for the 500 KB library download.

### Enhancements
- **Per-disc cover art**: Multi-disc albums (CD1/CD2/etc.) now carry per-disc `aaFile` in the album detail response. In the album detail view, switching disc tabs updates the main cover image to that disc's art (when it differs from the album cover), and each disc tab button shows a small thumbnail of its own cover when available.
- **BM25 column weighting for search**: FTS5 search now boosts title matches (weight 10) over artist/album_artist (5), album (3), album_version (2), and filepath (1). Searching "bohemian" will now rank a song literally titled "Bohemian Rhapsody" above results that only match the word in a folder path.

### Discogs
- **Fixed: "cannot commit — no transaction is active"** error logged during Discogs/Deezer art updates — a spurious `commitTransaction()` call was removed from `_updateArtRecord`.

## v0.3.2 (2026-06-22)

Small bugfixes.

- Fix download route error propagation (async/await)
- Improve error responses with proper HTTP status codes
- Minor internal cleanup

## v0.3.1 (2026-06-21)

Fix purge-orphaned-vpaths 500, WAV cover art folder write, and dependency bumps.

### Fix
- **Fixed: `POST /api/v1/admin/db/purge-orphaned-vpaths` returned 500** because `manager.js` (the manual re-export proxy for `sqlite-backend.js`) was missing the two new functions `getOrphanedVpaths` and `deleteOrphanedVpathRows` introduced in v0.3.0.

### Album art — WAV / AIFF files
- **Fixed: setting cover art for WAV (and AIFF/W64) files now writes `cover.jpg` to the track's folder** when no folder image is present. WAV containers cannot carry embedded art, so previously the image was downloaded and cached in the database but never made visible on disk. The folder image is now written at 1200 × 1200 px (matching the Album-Art Workshop quality), and the `cover_file` database column is updated accordingly — so the art appears immediately in the file browser, album library, and player without a rescan.

### Dependencies
- `axios` 1.17.0 → 1.18.0
- `fast-xml-parser` 5.8.0 → 5.9.3
- `joi` 18.2.1 → 18.2.3
- `undici` (transitive, group bump)
- CI: `actions/setup-node` 4 → 6, `aquasecurity/trivy-action` pinned to latest digest

## v0.3.0 (2026-06-20)

### Library — Orphaned vpath detection and cleanup
- **Fixed: "vpath X is not a root folder" error in the Album-Art Workshop** when library rows from a renamed or removed folder still exist in the database. The Workshop now skips any row whose vpath is not a current root folder in config, preventing stale entries from ever entering the workshop table.
- **Post-scan warning in the log** when orphaned vpath rows are detected in the `files` table after a rescan — points the admin to the new cleanup tool.
- **New admin action: Purge orphaned vpaths** (Admin → Library). A dry-run step reports the affected vpaths and row count before any deletion. Removes rows from both `files` and `album_art_workshop` for vpaths that no longer exist in config — recovers from folder renames without manual SQL.
- New endpoint: `POST /api/v1/admin/db/purge-orphaned-vpaths` — body `{ dryRun }`, returns `{ orphaned, deleted }`.

## v0.2.8 (2026-06-18)

Docker: PUID/PGID support and album-art permission safeguard.

### Docker — PUID/PGID support
- **The container now accepts `PUID` and `PGID` environment variables** (LinuxServer.io convention). When started as root the entrypoint reassigns the internal `node` user to those ids before dropping privileges, so the process uid/gid matches the host filesystem owner without needing a `user:` override in Compose.
- **Fixed: `user:` override in Compose no longer exits 70 spuriously.** The writable-dir check incorrectly included `/app/bin` — an internal container path that is never bind-mounted and therefore never writable by an arbitrary host uid. It has been removed from the check.
- **Album-Art Workshop: applying a cover now reports a clear error if the album folder is not writable** instead of crashing with an opaque `EACCES` HTTP 500. The message names the folder, the uid, and the fix to apply.

## v0.2.7 (2026-06-18)

Performance, Auto-DJ intelligence, and admin directory health checking.

### Database
- **5 new composite indexes** on `files` and `play_events` for faster Recently Added, decade browse, smart playlist year filters, artist home stats, and per-play lookups. The redundant 2-column `idx_pe_user_hash` index was replaced by a covering 3-column variant.

### Auto-DJ — genre drift prevention
- **Auto-DJ no longer locks into a single genre cluster.** A rolling 25-track genre history detects when a genre becomes over-represented (3 consecutive tracks, or ≥ 40 % of the last 25). When triggered, a single escape pick is requested with that genre blacklisted, breaking out of Trance / Hardstyle / Italo loops while still allowing natural exploration. Hard escape (5+ consecutive) also drops the similar-artist filter entirely to guarantee a way out. History persists across page refreshes and clears on queue/session reset.

### Admin — Directory Health Check
- **New "Scan" button under Admin → Directories.** Checks read and write access for every configured vpath root **and** all its first-level subdirectories. Results are shown inline with expandable per-vpath rows — only problematic subdirectories are listed, hidden dirs are skipped, and the scan is capped at 300 entries per path. Vpaths with issues auto-expand.

### Dependencies
- Removed `undici` from `package.json` — it was never imported; the only consumer was `@distube/ytdl-core` which manages its own version internally.
- Updated `axios` → 1.18.0, `eslint` → 10.5.0, `fast-xml-parser` → 5.9.2, `joi` → 18.2.3, `sharp` → 0.35.1.

## v0.2.6 (2026-06-17)

Sonos casting: the player UI now stays locked to the speaker, and seeking lands cleanly.

### Player — Sonos casting
- **The progress bar/waveform no longer runs ahead of the Sonos speaker.** A proper lead-in now pins the (muted) UI clock to the device's real position until Sonos actually starts streaming, then runs in lockstep — so there's no permanent head-offset and no backward jump when audio begins. The poll briefly speeds up (1 s) during this lead-in only; it stays at 3 s the rest of the track (and never speeds up near a track's end). The natural track-to-next transition, external-control cede, and stopped-stream self-heal are unchanged.
- **Seeking / fast-forwarding now lands cleanly instead of jumping back.** When you scrubbed, a position poll landing mid-seek could read the device's old position and snap the UI back to where you started. The poll now holds off its drift correction for a few seconds after a local seek, so the UI stays at the new position while the speaker catches up.

## v0.2.5 (2026-06-17)

Auto-DJ now survives a page refresh; reverted the Sonos casting-sync change (#32) that regressed real-world playback.

### Player — Auto-DJ
- **Auto-DJ now stays on across a page refresh.** The on/off flag was already saved but never restored on boot, so a refresh silently turned Auto-DJ off. It's now reapplied after the queue is restored (without force-starting playback — it takes over at the end of the current track as usual).
- **The Auto-DJ badge in the queue now survives a refresh.** The per-song `_dj` marker was dropped by the queue-compaction whitelist that keeps localStorage small, so the badge vanished on reload. `_dj` is now persisted with the queue.

### Deploys / cache-busting
- **Fixed: content-hash cache-busters never reached the main player.** The `/` route rewrote `index.html`'s `app.js?v=…` to the plain package version (`app.js?v=0.2.4`), pinning the URL across content changes, so a client-only deploy was invisible until a version bump or restart. It now serves the on-disk content-hash buster (stamped by `sync-webapp-version` on boot), so a changed asset gets a fresh URL and busts the browser cache without a version bump.

### Player — Sonos casting
- **Reverted #32.** The lead-in/anchor/device-end rework misunderstood how Sonos casting works: Velvet pushes a multi-track *window* and the device auto-advances through it itself. Disabling the local re-push plus the faster near-end polling made the "external control" cede fire on a normal track change — the web player paused, stopped syncing, and the UI froze on the finished song while Sonos played on. Restored the previous known-good behaviour. The original polish issue (UI clock slightly ahead of the speaker) will be re-addressed with a window-following approach, verified on real hardware before merge.

## v0.2.4 (2026-06-17)

i18n & British English polish — theme switcher fully translated, British spellings, Dutch admin theme labels.

### Player
- **Fixed: theme switcher buttons Velvet / Dark / Light had no i18n key.** All five theme buttons now use `data-i18n` spans. Dutch users see Donker / Licht / Hoog contrast / Kleurenblind. The High-contrast fallback text was also wrong ("Contrast" → "High contrast").

### Localisation — English
- **British English corrections in en.json.** Fixed: `behavior` → `behaviour`, `favorites` → `favourites` (Sonos Radio), `Customize` → `Customise` (Home/Shortcuts shelf buttons), `Colorblind` → `Colourblind`.

### Localisation — Dutch
- **Fixed: admin default-theme dropdown showed "Velvet Dark" / "Velvet Light" in Dutch.** Now correctly "Velvet Donker" / "Velvet Licht", matching the player theme switcher.

## v0.2.3 (2026-06-17)

Recently-added calendar-day view, scan-errors i18n fix, Auto-DJ similar-artists loop fix.

### Server
- **Fixed: Recently Added groups by calendar day, not by track count.** A bulk import of 500 albums in one session would fill the entire Recently Added view with just that session's tracks. The endpoint now uses a CTE to find the N most recent distinct calendar days on which tracks were added, then returns all tracks from those days — so a bulk import counts as one day and older additions remain visible.

### Admin
- **Fixed: scan-errors table footer showed wrong plural form.** The i18n translation call was missing the `count` parameter, causing several locales to display the singular form or a raw key regardless of how many errors were listed.

### Auto-DJ
- **Fixed: similar-artists mode looped over the same 2–3 songs when the library has few matching tracks.** The server-side ignore list is capped at 50% of the candidate pool; with a 3-track similar-artists pool only 1 song could be cooled at a time, so the other 2 cycled indefinitely. A `MIN_SIMILAR_POOL = 10` threshold now detects tiny pools after the similar-artist steps and forces the fallback chain to widen to the full library. A catch-all handles the no-BPM/no-key case where the existing BPM-gated fallback steps would not fire.

## v0.2.2 (2026-06-16)

Player experience — accessibility, design system, queue multi-select, and stability fixes.

### Server
- **Fixed: browser-cached `index.html` caused stale UI after deploys.** The HTML entry point was served without a `Cache-Control` header, so browsers applied heuristic caching and could hold on to old HTML for hours or days. New JS and CSS would load (they have content-hash cache-busters) but new DOM elements added to the HTML — like the queue selection bar — would be missing, silently breaking features. Now served with `Cache-Control: no-cache` so the browser always revalidates on the next navigation.

### Auto-DJ — fix localStorage quota crash
- **Fixed: Auto-DJ repeatedly threw `QuotaExceededError` and stopped picking next songs.** Two sources of localStorage bloat filled the 5 MB quota: (1) waveform cache keys (`wf:…`, ~2 KB each) accumulated forever — unnecessary because the server already persists generated waveforms to disk and returns them instantly on subsequent requests; (2) older Auto-DJ builds stored full file-path strings instead of bare artist names in the history key. Fix: the `wf:` localStorage layer is removed entirely and replaced with a session-only `Map` (used for crossfade look-ahead and fast track-switching within the same page load). The artist-history write now uses `slice(-500)` and a self-healing catch block. A one-time startup migration (`ms2_ls_clean_v1`) clears all existing `wf:` keys and the artist-history key for every user on first load.

### Player — accessibility
- **Track changes are announced to screen readers.** A polite ARIA live region now reads out *"Now playing: &lt;title&gt; — &lt;artist&gt;"* whenever the current track changes, so screen-reader users hear what started without hunting for the now-playing bar.
- **Text now meets WCAG AA contrast.** Secondary and tertiary text colours (`--t2`/`--t3`) were nudged lighter — keeping the same hue — so every normal-text pair clears the 4.5:1 AA threshold across the Velvet, Dark and Light themes (several previously sat at ~3.0–4.3:1, e.g. tertiary text on cards).
- **Two new accessible themes.** A **High-contrast** theme (pure black/white, AAA-level contrast, a bright focus ring) and a **Colorblind-safe** theme (a blue/orange palette that never relies on red↔green distinctions) join the theme switcher, which now wraps to fit the five options. Both persist like the other themes.
- **Fixed: the theme switcher was unreadable in High-contrast.** The segmented theme pill used the theme `--border` colour as its track fill, but High-contrast sets `--border` to pure white — so the pill turned white and the inactive labels (Velvet/Dark/Light/Colorblind) disappeared. The High-contrast pill now uses a dark track with a white outline, white labels, and a white-on-black active button.
- **Fixed: High-contrast and Colorblind themes resized the layout.** The responsive breakpoints that scale the queue-panel and sidebar widths (`--qp-width`/`--sidebar`) listed only the Velvet/Dark/Light themes, so the High-contrast and Colorblind themes — which redeclare those widths at higher specificity — ignored the breakpoints and locked to the full desktop width, making the panels jump when switching themes. All five themes now share the same responsive widths at every screen size.

### Player — design system (foundation)
- **Spacing and type-scale tokens.** CSS custom properties `--sp-1` through `--sp-8` (4 px → 64 px) and `--type-xs` through `--type-2xl` (11 px → 28 px) are now available in `style.css`. A representative adoption pass applies them to the nav sidebar, player bar text, queue panel sizing, and queue list text — the same values, now driven by a single definition.
- **Button class system.** A canonical `.btn` base class (reset, cursor, transition, font inheritance), `:focus-visible` ring, and `disabled` / `[disabled]` states are now applied consistently to `.btn-primary`, `.btn-ghost`, and `.btn-danger`. A new `.btn-icon` variant mirrors `.icon-btn` for icon-sized square controls.
- **SVG icon helper.** A small `icon(name, {w, h})` function returns named SVG strings for the six most-repeated shapes (`play`, `plus`, `more`, `search`, `music`, `check`). Row action buttons in the four song-row renderers (`renderSongRows`, `renderSongRowsWithPath`, `renderSearchRows`, `renderMostPlayedRows`) now call `icon('plus')` and `icon('more')` instead of repeating inline SVG literals.

### Player — queue multi-select
- **Click the position number to select; click the row to play.** The left-side number cell is now a dedicated select zone — clicking it toggles the checkmark without triggering playback. A plain click anywhere else on the row still plays the track. Ctrl/Cmd+click and Shift+click on any part of the row continue to work for power users. This resolves the UX clash where first-selecting an item also played it.
- **Ctrl/Cmd+click to select queue items, Shift+click to range-select.** Selected items show a checkmark in the position cell and a subtle `--active` background tint; selection state lives only in a JS Set, so it survives virtual-scroll row recycling correctly.
- **Selection bar with bulk actions.** When one or more items are selected, a compact bar appears above the queue list showing the count, a **Remove** button (deletes all selected tracks from the queue in one step, adjusting the current-song pointer cleanly), and an **Add to playlist** button (opens the existing playlist picker and bulk-adds all selected songs). The bar disappears when the selection is cleared.
- **Escape clears the selection.** The global Escape handler now also clears the queue multi-select and re-renders the queue when a selection is active.
- **Fixed: selection stopped working after logout → login.** `_initQueueListeners()` registered a second click handler on `#queue-list` on every login (logout does not reload the page). Each `.q-num` click fired twice — adding then immediately removing the item from the selection Set — so the bar never appeared. A one-per-page-load guard prevents re-registration.

## v0.2.1 (2026-06-16)

Makes Subsonic server-side play-queue persistence self-consistent across upgrades and rescans.

### Subsonic — fixes
- **Server-side play-queue restore is now self-consistent.** For clients that persist their queue on the server via `savePlayQueue`/`getPlayQueue` (e.g. DSub, play:Sub), the saved `current` track id is now re-encoded through the same resolver as the queue entries, so it always matches one of the returned entry ids — even after a Velvet upgrade (older queues stored bare-hash ids) or a library rescan (which reassigns the rowid embedded in each id). Previously `getPlayQueue` echoed `current` verbatim while rebuilding the entries in the canonical `<hash>@<rowid>` form, so the two could diverge and a client could lose its resume point. `getPlayQueue` now falls back to the head of the queue if the current track is gone, and `savePlayQueue` canonicalises ids before storing.
  - *Scope note:* this does **not** affect clients that keep their queue entirely client-side (e.g. Feishin, which never calls these endpoints). A separately reported Feishin symptom — a restored or replaced queue playing the previous queue's next track — was traced to Feishin's own gapless prefetch and is not addressed by this change. See `docs/dev/feishin-gapless-findings.md`.

## v0.2.0 (2026-06-16)

Player experience overhaul + queue-reliability fixes.

### Player — perceived performance & feedback
- **Skeleton loaders.** Slow views now show shimmer placeholders shaped like their result instead of a blank pane or a bare spinner — the Artists gallery, Album Library, search results, and the Home shelves (each shelf fills in as its data arrives).
- **Reduced-motion support.** Velvet now honours the OS *"reduce motion"* setting: a single global rule neutralises every CSS animation/transition, and the auto-triggered JS animations (the Auto-DJ dice throw and the scrolling-title marquee) are skipped via a `_reducedMotion()` guard.
- **Keyboard focus ring.** A consistent `:focus-visible` outline (a new per-theme `--focus` token) now appears on nav buttons, icon buttons, song/queue rows, cards and sliders when navigating by keyboard — and never on mouse/touch.
- **Stacking toasts.** Toasts now stack instead of overwriting one another, announce to screen readers (`role="status"`, errors `role="alert"`), and can carry an action button.
- **Add-to-playlist is instant.** Adding a song to a playlist confirms immediately and reconciles in the background; if the request fails, the error toast offers a **Retry** instead of a dead end.

### Player — empty states & onboarding
- **Clearer empty states.** A consistent illustrated placeholder (icon + title + message + a one-tap action) now replaces bare one-liners for an empty queue, an empty playlist, no starred songs, and zero search results — each offering a relevant next step (browse music, browse by artist).
- **First-run tip.** A quiet, dismissible strip on Home points newcomers at the `?` keyboard-shortcut overlay and Auto-DJ. It appears once and never again after it's dismissed.

### Player — command palette
- **`Ctrl`/`Cmd` + `K` command palette.** A fast fuzzy launcher: type to filter, arrow-keys to move, Enter to run, Esc to close. Jump to any sidebar view or run a transport action (play/pause, next, previous, shuffle, repeat, open equalizer, keyboard-shortcuts help) without reaching for the mouse. It reuses the existing controls' handlers, announces as a dialog with a listbox, and skips its entrance animation under *reduce motion*.

### Player — queue quality-of-life
- **Jump to now playing.** A new button in the queue header re-centres the list on the currently-playing track — handy after scrolling through a long queue.
- **Drag drop-indicator.** Dragging a queue item now shows a precise insertion line at the exact spot it will land (top or bottom of the hovered row, matching the drag direction), instead of just highlighting the row.

### Player — visual delight
- **Buffered-range indicator.** The progress bars (player bar and the Now-Playing view) now show a faint bar that fills ahead of the playhead as audio buffers, so you can see how much is loaded. It stays hidden for live radio streams.
- **Soft view cross-fade.** Switching views now gives the content a brief, subtle fade-in instead of an instant swap. (Implemented as a synchronous CSS animation rather than the View Transitions API, which would have broken views that read the DOM immediately after rendering; it is automatically disabled under *reduce motion*.)
- **Waveform stays on-brand.** The seek-bar waveform's unplayed bars now use a low-alpha tint of the brand gradient instead of a flat neutral grey, so a freshly-loaded track reads as on-brand rather than dead. Played/unplayed contrast now comes from opacity rather than a grey-vs-colour split.

### Tooling
- **Content-hash cache-busters.** Webapp asset URLs are now stamped `…?v=<version>-<hash>`, where the hash is derived from each file's content (`scripts/sync-webapp-version.cjs`). The URL therefore changes whenever a file's content changes — so a merged webapp change reaches browsers on the next deploy without waiting for a version bump, closing a gap where testers kept loading a stale cached `app.js` after a deploy. The hash is deterministic, so the `version-sync` CI gate still passes.

### Player — fixes
- **Queue now survives a refresh even when localStorage is full.** A stale, pre-cap value (an old multi-MB Auto-DJ ignore list, e.g. orphaned under a differently-cased username that the per-user heal path missed) could fill the browser's ~5 MB storage quota, after which the queue write silently failed and the queue was lost on every reload. Three changes fix and harden this: (1) a boot-time sanitizer drops **any** Velvet localStorage value over 512 KB (no legitimate key is remotely that large — the windowed queue tops ~240 KB and the server reseeds prefs and the queue); (2) `persistQueue` reclaims that space and retries the write before falling back to a smaller window; (3) starting fresh playback now actually clears the persisted Auto-DJ ignore list (it previously reset only the in-memory copy, leaving a stale value in localStorage that `_syncPrefs` would push straight back).
- **Auto-DJ no longer floods the console with `QuotaExceededError`.** The Auto-DJ recently-played memory (`ms2_dj_ignore_*` in localStorage) grew without bound — on a large library the server-returned ignore list is tens of thousands of entries, and the whole array was re-serialised on every pick. It eventually exceeded the browser storage quota and every prefetch/fetch threw repeatedly. The list is now capped to a rolling 2 000-entry window and every write is fail-safe, so a full store can never break playback or spam the console. Oversized entries left over from earlier sessions are trimmed automatically on next load and on prefs sync.

## v0.1.7 (2026-06-14)

Album-Art Workshop — MusicBrainz covers, a proper review journey, and full undo.

### Album-Art Workshop
- **MusicBrainz / Cover Art Archive is the first art source.** For albums whose tracks carry a MusicBrainz release id (from Tag Workshop enrichment), the workshop fetches the official front cover from the [Cover Art Archive](https://musicbrainz.org/doc/Cover_Art_Archive/API) first; only when CAA has nothing does it fall back to Discogs → Deezer → iTunes. Releases with no CAA art are never shown — they fall through. ~70% of enriched art-less albums get an official cover this way.
- **Preview before apply — no more wrong covers stored.** Clicking any cover (the big one or a small alternate) now opens a **large preview** with **Apply this cover** / **Back**. Alternates are bigger, and nothing is written until you confirm.
- **Full undo (Restore).** Every apply snapshots the album's previous art; the **Applied** view shows the stored cover with a **Restore** button that reverts exactly (folder `cover.jpg` + DB pointers, or removes it if the album had none).
- **Fix a cover (any album).** A new **Fix a cover** mode searches *any* album — including ones that already have a wrong cover (which never appear under “missing”) — shows the current art, and lets you replace it from **all sources** or a manual URL. New `GET /api/v1/admin/art/find` + `POST /api/v1/admin/art/fix-suggest`.
- **Source filter + MusicBrainz view.** A source chip row (All · ♪ MusicBrainz · Discogs · Deezer · iTunes, with counts) next to the status chips lets you check suggestions by provider.
- **Find missing covers (MusicBrainz).** A dedicated button in the MusicBrainz box runs a Cover-Art-Archive-only pass (`POST /api/v1/admin/art/scan { source:'musicbrainz' }`). Per-album, a **Find cover** button searches a single folder on demand.
- **Batch apply.** **Apply best cover to selected** + `POST /api/v1/admin/art/apply-batch` apply the preferred cover to many albums at once.
- **Seek alternatives for MusicBrainz-only covers.** When an album's only suggestion is the official Cover Art Archive cover, a **Seek alternative covers** button now queries Discogs, Deezer and iTunes on demand (`POST /api/v1/admin/art/suggest { allSources:true }`), shows a spinner while searching, then lists the alternatives like any other source so you can compare and pick.
- **Bigger, clearer previews in Fix a cover.** Suggestions render as larger tiles (with a source badge and a hover *Preview* hint), the album's **current cover is itself clickable** to open a full-size view, and the search-result thumbnails are enlarged — so you can actually see what you're choosing.
- **Detect automatically, apply only on a human decision.** The workshop is deliberately proposal-only: because the library is mostly singles, 12-inches and loose songs (where art searches throw many false positives), nothing is ever written to disk until the admin confirms the cover. See the **Philosophy** section in [docs/album-art-workshop.md](docs/album-art-workshop.md).
- **Cover-forward UI** with source badges (Cover Art Archive covers get a blue **♪ MUSICBRAINZ** badge) and a visible **Prefer official Cover Art Archive covers** toggle (on by default). See [docs/album-art-workshop.md](docs/album-art-workshop.md).

## v0.1.6 (2026-06-13)

Release tooling hardening.

### Maintenance
- **`npm run release` now rebases before pushing.** The first run of the new release script failed when `main` had advanced (Dependabot merges) since the local commit. The Push step now runs `git pull --rebase origin main` before `git push`, so concurrent commits on `main` are integrated automatically instead of the push being rejected.

## v0.1.5 (2026-06-13)

Sonos casting fixes.

### Sonos
- **Fixed: hi-res FLAC silent on Sonos when queued via a child vpath.** `/cast-queue` looked up the track's `sample_rate` with an exact `(vpath, filepath)` match, which misses for child vpaths (e.g. `12-inches`) — their files are indexed under the parent ROOT (`Music`). With `sample_rate` unknown, hi-res (>48 kHz) detection failed and the file streamed **directly** instead of being transcoded, so Sonos (which can't decode 192 kHz) played silence. `/cast-queue` now uses the same child-vpath fallback as `/cast`, so hi-res files are correctly transcoded to 48 kHz MP3 and play.
- **Cast log now names the song.** The `cast-queue` log line shows the now-playing track and how it's routed, e.g. `cast-queue ▶ Alphaville - Sounds Like A Melody [12-inches/A/…flac] (transcoded 192000Hz) → 10.1.1.210`. A direct hi-res stream is flagged `(DIRECT … — Sonos may not decode)`. Upcoming queued tracks are logged separately.

### Maintenance
- **One-command releases.** `npm run release` (or the `/release` command) runs the whole release sequence — bump `package.json`, `sync-version`, release-note retention, `docs/docker.md` pin, tests, commit, push, tag, GitHub release — with safety guards (must be on `main`, Mon–Fri 09:00–17:00 CET blackout check, tag must be free, changelog entry + `releases/vX.Y.Z.md` required). Version and title are read from the top changelog entry. Flags: `--dry-run`, `--no-push`, `--force`, `--skip-tests`, `--title`. See `docs/dev/release.md`.

## v0.1.4 (2026-06-13)

Sonos Favourites — every service, hide controls, live now-playing.

### Sonos
- **All favourites, not just radio.** New `GET /api/v1/sonos/favorites` returns every "My Favorites" entry (FV:2) — Sonos Radio, Spotify, Apple Music, TuneIn, etc. — each tagged with its `service`. Previously only Sonos Radio stations were surfaced, so a Spotify favourite like "New Music Friday NL" was filtered out of the radio list; it now appears. `radio-favorites` still returns the radio-only subset.
- **Play any favourite, any service.** New `POST /api/v1/sonos/play-favorite` plays a favourite by its FV:2 id by replaying the favourite's own stored `res`/`resMD` (which carries the device's service auth token), so Spotify/Apple Music playlists work — not just `x-sonosapi-radio:` stations. Container favourites (playlists) are enqueued; single streams are set directly on the transport.
- **Favourite playback now behaves like a real output.** Starting a favourite (e.g. a Spotify playlist) puts the web player into a dedicated Sonos-Favourite mode: the browser is paused + muted, the player bar shows the device's **live now-playing** (track title/artist/cover + progress, polled every 3 s) and the output button shows the room. Pressing **Play** — or picking any local track — takes control back to the browser and stops the favourite. `GET /api/v1/sonos/transport-status` now also returns `trackTitle`/`trackArtist`/`trackAlbum`/`trackArt`/`trackUri`. *(The full-screen "Playing Now" view still reflects the library queue, not external favourites; the player bar is the live indicator.)*
- **"Sonos Radio" view renamed to "Sonos Favourites".** It now lists every favourite (all services), so the radio-only name no longer fit.
- **Non-playable shortcuts hidden by default.** Favourites with no playable resource (the art-less Sonos shortcut folders like "Nu trendy", "Sonos presenteert", "Sonos Radio ontdekken" that can't be started via the local API) are concealed by default instead of cluttering the list. They — and any admin-hidden favourites — are recalled via **Show hidden (N)**.
- **Hide favourites you don't want.** Each favourite row has an admin **Hide**/**Show** toggle; hidden ones drop out of the list. Stored in config (`sonos.hiddenFavorites`, all users) keyed by a stable content id via the new `POST /api/v1/sonos/favorite-visibility`.
- **Self-healing default-room IP (persisted).** When a cast redirects after DHCP moves the speaker, the rediscovered IP is now written back to the saved `defaultRoom` in config (matched by UUID), so favourites/cast calls stop pointing at the dead address. Complements the in-memory `_sonosTargetIp()` resolution from v0.1.2.

## v0.1.3 (2026-06-13)

Sonos queue mirroring.

### Sonos
- **The Sonos app now shows the queue.** While casting, Velvet mirrors a window of the player queue (current + up to ~30 upcoming) onto the Sonos queue via the new `POST /api/v1/sonos/cast-queue` (plays the current track immediately, appends the rest in the background). The web player stays the source of truth.
- **Per-row album art in CLIC.** Queue-row art is served through the speaker's `/getaa` proxy (extracts the embedded cover from the stream); transcoded streams fall back to the cached `/album-art/` URL. CLIC shows title + duration + per-row art. (The official Sonos S2 app resolves queue-row metadata by source, so its list rows stay blank for HTTP-streamed content — a structural S2 limitation; now-playing renders fully everywhere.)
- **Bidirectional pause + cede control.** Pause/resume from the Sonos app or CLIC is now reflected back in the web player (the sleep LED follows). Navigating on the Sonos app (next / previous / shuffle) makes the web player cede control — it pauses and stops syncing until you press Play in the web again.
- **Never deletes a foreign queue.** `POST /api/v1/sonos/queue/clear` (used on output-switch / tab-close) wipes the Sonos queue only if every track is Velvet's; a user-built queue (e.g. Spotify) is left untouched.
- `GET /api/v1/sonos/transport-status` now also returns the current `track` number.

## v0.1.2 (2026-06-13)

Sonos fix.

### Sonos
- **Fixed: "Sonos Radio" nav hidden after the speaker's IP changed.** The Radio-nav reachability check (and the favourites/browse loaders) used the stored default-room IP, which goes stale when the speaker's DHCP address changes — probing the dead address hid the menu even while casting worked. `_sonosTargetIp()` now resolves the default room to its live discovered IP by UUID, self-healing DHCP drift.

## v0.1.1 (2026-06-13)

Sonos sleep mode.

### Sonos
- **Sleep mode (opt-in, per admin).** Enable under **Admin → Sonos**. When on and casting to a Sonos device, **pause turns the speaker's status LED off** (direct sleep — a paused/zero-volume state; the device stays reachable) and **play turns it back on**. Selecting or re-selecting a device aligns the LED with playback (paused keeps it asleep, playing wakes it), and closing the tab drops the LED.
- **New endpoints.** `GET`/`POST /api/v1/sonos/led` read/set the status LED (`GetLEDState`/`SetLEDState`); `GET`/`POST /api/v1/sonos/sleep` read/set the native sleep timer (`ConfigureSleepTimer`). `POST /api/v1/admin/sonos` now accepts `sleepEnabled`.
- **Admin test panel.** With sleep mode enabled, a test panel exposes **Sleep now** / **Wake** with a live countdown plus transport + LED readout to verify the device responds. Hidden when sleep mode is disabled.
- **Admin notes.** Clarified that sleep mode is a reachable paused/zero-volume state, not a power-off, and that the device's **Battery Saver** (a Sonos cloud/app setting, not on the local API) powers the speaker off after ~30 min idle — disable it in the Sonos app for a reachable low-power sleep.

## v0.1.0 (2026-06-12)

Accessibility milestone.

### Accessibility
- **Keyboard & screen-reader support across the player.** The seek/progress bars are now real ARIA sliders (`role="slider"`, keyboard-focusable, live position announced as "1:23 / 4:05"). Icon-only buttons get an `aria-label` automatically (mirrored from their translated tooltip). Every dialog now announces itself (`role="dialog"`/`aria-modal`), traps focus while open, closes on `Esc`, and restores focus to the control that opened it.
- **Expanded, discoverable keyboard shortcuts.** Added `/` (jump to search), `R` (cycle repeat) and `?` (open an in-app keyboard-shortcuts cheat-sheet), alongside the existing `Space`, `←/→`, `Shift+←/→`, `↑/↓`, `M`, `S`. New `docs/accessibility.md` documents the full set.

### Admin
- **"Backup" is now "Backup & Logs".** The log download and the "write logs to disk" toggle moved into this page; the separate Logs page was removed. The log download is now a clean bundle of only `*.log` files from the **last 7 days** — no rotate-audit `.json`, no stray sub-folders.

### Sonos
- **Unreachable devices are clearly marked and can't be mis-selected.** In the output picker a device shows yellow (checking) → green (ready) → **red (offline, not selectable)**; you can no longer pick a dead device and trigger a cast error.
- **Quieter logs.** Sonos discovery now logs only on state change instead of repeating "device unreachable" every few minutes.

### UI
- Minor login-screen wording tweak.

## v0.0.9 (2026-06-12)

### Build & maintenance
- **Version sync now covers every webapp cache-buster.** `scripts/sync-webapp-version.cjs` now stamps any `.js`/`.css` `?v=` cache-buster from `package.json` in every webapp entry document. The mobile stylesheet cache-buster (`mobile/app.css?v=`) was previously not bumped on release, so mobile users could keep loading a stale cached stylesheet after an upgrade. All cache-busters are again single-sourced from `package.json`.

## v0.0.8 (2026-06-12)

### Fixes
- **Sonos — auto-resume when the stream drops.** If a Sonos device goes silent mid-track while it should be playing (the HTTP stream dropped or the device idled), the player now detects the stopped device and re-casts the current track at the current position automatically — no more switching output Web↔Sonos to get sound back. Guarded so it won't loop or interrupt the natural end-of-track hand-off to the next song.
- **Shared playlist pages play again.** The public share page (`/shared/...`) failed to load its player under the strict Content-Security-Policy because its logic ran as an inline script. The player code is now an external script and the playlist data is passed as a non-executable JSON block, so the page works without weakening CSP.

## v0.0.7 (2026-06-12)

### Fixes
- **Server speaker (MPV cast) — resilient resume.** Playback now recovers on its own after a backend restart, even while the browser tab is in the background. The cast heartbeat moved into a Web Worker (which browsers do not throttle when a tab is hidden), MPV auto-starts on the first cast request after a restart, and an active stream is no longer stopped by the idle watchdog while it is genuinely playing. A hidden tab no longer pauses the server speaker by mistake.
- **Cross-device queue resume.** Reloading the player on a second device/browser now restores the song that was actually playing or paused — not the first track in the queue. Boot-time restore no longer overwrites the server-side queue before it has been read, and the current track is matched by file path so the right row is selected and scrolled into view.
- **Subsonic — duplicate content hashes.** Song IDs are now always disambiguated per file, so Subsonic clients no longer confuse two different files that happen to share a content hash; hash lookups return a stable row.

### Internal
- Content-Security-Policy now sets an explicit `worker-src 'self' blob:` so the cast heartbeat Worker loads correctly.

## v0.0.6 (2026-06-12)

### Features
- **Album-Art Workshop** (admin): finds albums that have no cover art, fetches cover suggestions from Discogs, Deezer and iTunes, and lets you approve a thumbnail to write `cover.jpg` into the album folder (plus cached + thumbnailed art for instant display). A review-first design — nothing is written without approval, unless **Auto-approve the best match** is enabled. The suggestion pass runs through the background broker, so it is serialised and never competes with a library scan; with **Auto-suggest for newly added folders** enabled it re-runs automatically after each scan to cover new, art-less folders. Endpoints under `/api/v1/admin/art/*`.

### Fixes
- Docker migration: first boot now correctly renames the legacy database file to `velvet.sqlite` when the new database file is absent, so existing user metadata such as starred titles survives a redeploy.
- Admin backup/import: legacy backup archives that still contain the old database file are now accepted during restore.

### Docs
- Install and backup docs now explain the SQLite migration and legacy restore compatibility.

## v0.0.5 (2026-06-11)

### Fixes
- Scanner: Docker/library scans no longer hang forever on a single malformed file during targeted metadata backfill. All scanner re-parse phases now run under the same 30 s timeout guard as full parses, and timeout logs now include the exact phase + file path so stuck files can be identified from logs.

### UI
- Player branding: enlarged the sidebar Velvet logo and the centre VU logo so the branding reads more clearly during playback.

### Docs
- Docker: clarified that `ghcr.io/aroundmyroom/velvet:latest` can be used directly in addition to version-pinned tags.

### Cleanup
- Removed the unused legacy `webapp/alpha` frontend files so the repo no longer carries an unmaintained alternate client surface.

## v0.0.4 (2026-06-11)

### Fixes
- Anonymous telemetry ping now targets the stable custom domain `velvet.aroundmyroom.com` instead of the old `velvet-velvet.aroundmyroom.workers.dev` subdomain, which had been renamed and was returning 404 — instance pings work again.

### Docs
- Added a one-time "Switching from the previous upstream repo" guide to `docs/install.md` for bare-metal/Node users moving an existing clone to the new `Velvet` git repo (the fresh history makes a plain `git pull` fail). Covers the in-place remote switch and a fresh-clone alternative; config/data is preserved automatically since it lives in gitignored folders.

## v0.0.3 (2026-06-11)

### Build & maintenance
- Version is now single-sourced from `package.json`. A new `scripts/sync-webapp-version.cjs` stamps the version into every webapp cache-buster and version string (`index.html`, `app.js` `VELVET_VERSION`, the login version tag, `admin/index.html`, `shared/index.html`, `mobile/index.html`, `webapp/package.json`). It runs automatically on server boot and via `npm run sync-version`, so a release only edits `package.json` instead of 8–10 files.

## v0.0.2 (2026-06-11)

### Player & visualizer
- Milkdrop "Velvet" preset now features the Velvet logo as a sound-reactive centrepiece: hue-cycling halo and logo glow that pulse on bass, rotating aura rays that react to treble, and beat-rings that emanate from the logo
- Sidebar: removed the duplicate plain "Velvet" label; the styled logotype now aligns to the logo height

### Fixes
- Auth: stop repeated `401` failures on background polls. `api()` now clears an expired/invalid token centrally so guarded pollers stop retrying a dead token; pre-login poll guards corrected (`/sonos/devices`, `/radio/schedules/active`, scan status)
- Sonos: selecting Sonos no longer leaves the browser audible while keeping the VU meters and spectrum alive — browser output is silenced via the cast-mute gain node without starving the analyser feed
- Queue: localStorage quota overflow no longer spams the log or hammers the DB sync every cycle — it now retries a smaller window first and throttles the DB fallback
- Scanner: multi-disc albums can use a parent-folder cover (`../Folder.jpg`) without tripping the "path outside allowed root" guard
- Recently Added: ordering now uses the time the scanner first discovered a file, not the file's modification date, so freshly scanned files sort correctly

### Docs & maintenance
- Docker: added a migration guide for users moving from the previous Docker image
- Removed unused GitHub Actions workflows (Build Webapp, build-electron, Deploy Demo Site, Update Website)

## v0.0.1 (2026-06-11)

- Initial public release of Velvet
- Established repository, CI/CD pipeline, and Docker image publishing
- Multi-arch Docker image (`linux/amd64` + `linux/arm64`) via `ghcr.io/aroundmyroom/velvet`
- GitHub Actions: docker-publish, build, test-ffmpeg-bootstrap
- CLAUDE.md and project guidelines added
