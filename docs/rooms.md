# Velvet Rooms — play on Sendspin speakers

**Velvet Rooms** plays your library on speakers around the house, in sync.
Velvet implements the Sendspin protocol and acts as a Sendspin server: it finds
Sendspin speakers on your network, you allow or pair them in the admin page,
group them into rooms, and pick a room in the player. Velvet Rooms works with
Sendspin speakers; it is not a Sendspin product, and it is not certified by
the Open Home Foundation.

What you get:

- **Rooms.** Every speaker starts as a room of its own. Combine speakers into
  one room and they play the same music, sample-accurately in sync.
- **A queue on the server.** Once a room plays, the queue lives on the
  server. Close the browser, switch off the laptop — the room keeps playing.
- **The speaker's own controls work.** Play/pause, next, previous and volume
  buttons on the speaker control the room's queue. Speakers with a display
  show the title, artist, album and artwork; speakers that support it get a
  colour palette taken from the artwork.

The feature is off by default.

---

## What works with it

Anything that implements the Sendspin protocol as a player. Devices and
programs known to speak it:

| Device / program | Notes |
|---|---|
| **Home Assistant Voice Preview Edition** | ESPHome device. Found automatically on the network. |
| **Home Assistant Connect AUX-2** | ESPHome device. Found automatically on the network. |
| **Other ESPHome speakers** | Any ESPHome build with the Sendspin media player component. |
| **sendspin-cpp-cli** (github.com/Sendspin/sendspin-cpp-cli) | Reference player for Linux, Raspberry Pi, macOS and Windows; headless. |
| **sendspin-python-cli** (github.com/Sendspin/sendspin-python-cli) | Second reference player (`pip install sendspin`). |
| **Sendspin for Windows** (github.com/Sendspin/sendspin-windows) | Windows app. Connects to the server itself (finds it over mDNS or takes `host:8927` by hand) and pairs with a pairing token, see [Pairing with a token](#pairing-with-a-token-advanced). |

Which pairing method a device offers, whether it has buttons or a display,
and which audio formats it takes is up to the device. The admin page shows
what each one reports (manufacturer, model, software version) and only offers
what the device supports.

**Windows firewall.** Sendspin for Windows connects out to Velvet, so it needs
no inbound rule for playback. Finding the server automatically needs mDNS: when
Windows asks whether to allow the app on networks, allow it on private
networks. On a network Windows treats as *Public*, discovery is usually
blocked — enter the server address (`velvet-host:8927`) in the app instead.

Sonos speakers do not speak Sendspin. They can still **follow** a room (see
[Sonos speakers in a room](#sonos-speakers-in-a-room)), or keep using
[Sonos cast](sonos.md) on their own.

---

## How it differs from Server Audio and Sonos cast

| | Velvet Rooms | [Server Audio](server-audio.md) | [Sonos cast](sonos.md) |
|---|---|---|---|
| Plays on | Sendspin speakers, any number, in sync | The server's own sound card | One Sonos room |
| Who owns the queue | **The server** (the room) | The browser | The browser |
| Browser closed | Keeps playing to the end of the queue | Stops advancing | Mostly stops advancing (the server has a fallback, see [sonos.md](sonos.md)) |
| Speaker buttons | Control the room's queue | — | Sonos app/buttons, not the Velvet queue |
| Gapless | Yes (one continuous stream per speaker) | mpv | No (one track per cast) |

Server Audio and Sonos cast treat the output as a plain speaker: the browser
decides what plays next. A Sendspin speaker can press *next* itself, so the
queue has to live where the speaker can reach it — on the server. When you send
music to a room, the browser hands its queue over and becomes a remote for that
room.

---

## Enabling it

1. **Admin → Velvet Rooms.** Switch it on. The status shows *Running*; if it
   says *Enabled, not running*, the error below it says why (usually the port
   is in use).
2. **Server name** — the name speakers and their apps show for this server.
   Default `Velvet (<hostname>)`.
3. **Port** — TCP port speakers connect to, default **8927**. Changing it
   restarts the listener; rooms that are playing stop.
4. **Server ID** — the short form of this server's identity key. It is part of
   the backup; a new ID means every speaker has to pair again.

No Velvet restart is needed. The same settings live under `sendspin` in the
config file, see [json_config.md](json_config.md#velvet-rooms-sendspin)
(`enabled`, `name`, `port`, `bind`, `path`, `discovery`).

Who may play to rooms: admins, and users with the **Cast** permission
(*Admin → Users*, `allow-mpv-cast`) — the same permission as Server Speaker.

---

## Network requirements

- **Same network.** Velvet and the speakers must be on the same LAN segment.
  Discovery is mDNS (multicast), which does not cross VLANs or routers unless
  you run an mDNS reflector.
- **TCP 8927** (or the port you set) inbound on the Velvet host, for speakers
  and apps that connect to the server.
- **UDP 5353** (mDNS) on the Velvet host, for discovery both ways: Velvet
  advertises itself as `_sendspin-server._tcp` and looks for speakers that
  advertise `_sendspin._tcp`. Velvet then connects to the speakers it finds.
- Discovery works over IPv4 and IPv6. Speakers that offer only IPv6 are
  reached on their global or ULA address (not link-local). For speakers to
  reach Velvet over IPv6, set the Rooms bind address to `::`.
- **Wi-Fi:** many access points drop multicast toward Wi-Fi clients, so a
  speaker on Wi-Fi may never show up. Add it by address instead — see
  [Adding a speaker by address](#adding-a-speaker-by-address).
- **Docker:** mDNS does not reach a container on the default bridge network.
  Use `network_mode: host` for discovery. Without host networking, publish
  port 8927 and point the speakers at the server by address — see
  [docker.md](docker.md#velvet-rooms-sendspin-speakers).

---

## Speakers: states and what to do

The **Speakers** card lists every speaker Velvet has seen. Each one shows its
name, manufacturer, model and software version, the first characters of its
ID, and the room it is in. If two speakers share a name, a warning says so —
compare model and ID before you allow one you do not recognise.

Every speaker has a state label. When the connection state differs from the
trust state, both are shown (for example *Offline* next to *Paired*).

| Label | Meaning | What you can do |
|---|---|---|
| **New** | Seen on the network, not trusted yet. Nothing plays on it. | **Allow this speaker** (if the speaker permits playing without pairing) or **Pair**. If it says *This speaker only plays after pairing*, pair it. |
| **Allowed** | Allowed to play without pairing. | Play to it. **Pair** to upgrade to a trusted connection, or **Revoke** to take the permission back. |
| **Paired** | Paired: the speaker and Velvet have a shared secret. | Play to it. **Unpair** when you no longer want it. |
| **Pairing…** | A pairing attempt is running. | Finish it in the pairing box, or **Show pairing** to reopen it, or **Cancel pairing**. |
| **Not recognised** | The speaker no longer accepts this server's pairing. Usually it was reset to factory settings, or it dropped the pairing to make room for another server. Nothing plays on it. | **Pair again**. Velvet never falls back silently to unpaired play. |
| **Playing from another server** | Available, but another Sendspin server is using it. Velvet does not take it back on its own. | **Connect** to take it back. |
| **In use elsewhere** | The speaker is busy with another source (for example a TV input). It waits in a room of its own. | Nothing; when it is free, move it back to its room (Rooms card, or the speaker's own switch button). Velvet never pulls it back automatically. |
| **Offline** | Not connected. *Last seen* tells you when it was. | Switch it on. **Connect** tries to reach it now. |

Every speaker also has **Rename** (never interrupts playback) and **Forget**.
*Forget* removes the pairing, the permission, its name and its place in rooms —
use it when you sell or give away a speaker. A forgotten speaker that is still
on the network shows up again as *New*.

When Velvet is not playing on a speaker, it releases it, so another server (a
Music Assistant install, a second Velvet) can use it in the meantime.

---

## Allow or pair?

Every connection between Velvet and a speaker is encrypted, paired or not.
The difference is who can prove who they are:

- **Allowed (not paired):** encrypted, but not authenticated. Neither side can
  be sure the other is the device it claims to be. Something else on your
  network could pose as the speaker, or as a server. Fine for a home network
  you trust; it is how most people use a plain speaker.
- **Paired:** encrypted *and* authenticated. During pairing the speaker and
  Velvet agree on a secret key that only the two of them hold. From then on,
  each proves itself to the other on every connection; a device without the
  key is refused.

Allowing is one click. Pairing needs a code or a token from the speaker.

### Pairing with a code

Click **Pair**. The speaker must be online. Velvet asks the speaker for a
code; depending on the device you get:

- a **six-digit code** the speaker shows or reads out (`123-456`). Start
  pairing on the speaker itself first (its button or app) and only then read
  the code. Don't trust a code the speaker shows without that step: another
  server on your network could make the speaker show its own code. Or
- an **eight-digit code** printed on the speaker or in its leaflet
  (`1234-5678`), usually entered while a pairing button is held or a pairing
  window is open.

Type the code in the boxes, one digit per box (pasting the whole code works
too), and press **Pair**. Some speakers first hold the pairing back and ask you
to do something — press a button, confirm on the device. Velvet shows their
message under *"<name> says:"* as plain text; follow it.

- *That code did not match* — enter it again. After repeated wrong codes the
  button waits a few seconds (*Try again in N s*); the wait grows each time.
- *Too many wrong codes* — the speaker stopped the attempt. Start pairing on
  the speaker again.
- *Another server is pairing with this speaker right now* — wait and try again.
- The attempt is cancelled if nothing happens for 6 minutes.

When it says *Paired. The speaker now trusts this server.*, you are done.

### Pairing with a token (advanced)

Some speakers and apps pair with a **pairing token** instead of a code. In
Sendspin for Windows it is **Show Pairing Token**. Clicking **Pair** on such a
speaker opens the token section; you can also open **Pairing token (advanced)**
under the speaker list yourself.

1. Pick the speaker, or leave *Use the speaker in the token*.
2. Paste the token as shown. Spaces and the `SP:` prefix are fine; letter case
   does not matter.
3. **Pair with token.**

If the speaker is connected, pairing starts right away. If it is not, Velvet
keeps the token and the speaker pairs the next time it connects (within 24
hours). A token for a different speaker than the one you picked is refused
before anything is sent. Treat a token like a password: anyone who has it can
pair as that speaker.

### Adding a speaker by address

A speaker that never appears under **Speakers** — typically on Wi-Fi, where
access points often drop the multicast discovery messages — can be added by
hand. Open **Add a speaker by address (advanced)** under the speaker list,
enter its IP address (for example `192.168.1.40`, or `192.168.1.40:8928` if it
does not use the default port 8928) and click **Connect**. Once it answers it
shows up as *New*; allow or pair it as usual.

Only addresses on Velvet's own network are accepted. Velvet remembers the
address after the first connection and dials it again after a restart; give
the speaker a fixed IP address (a DHCP reservation) so it keeps working.
**Forget** removes the address too.

### "Not recognised" after a reset

A speaker that was reset to factory settings, or that dropped this server's
pairing (speakers keep a limited number of pairings and drop the oldest), no
longer has the shared key. Velvet shows *Not recognised* and plays nothing on
it until you pair again: **Pair again** (code) or a new token. Restoring a
Velvet backup with a different server key has the same effect on every
speaker, see [Backup](#backup).

---

## Step by step

Three things most people want to do. You need the **Cast** permission (an
admin has it), and Velvet Rooms switched on with at least one speaker allowed
or paired (see [Enabling it](#enabling-it)).

### 1. Play music in one room

1. Play something in the browser as usual, or just put songs in the queue.
2. Click the **Cast to…** button in the player bar (the box-shaped icon right
   of the play buttons, next to the headphones).
3. Under **Velvet Rooms**, click the room (a speaker you added is a room of
   its own, named after the speaker).

The queue moves to the room, the song continues where it was, and above the
player buttons you see **Playing in *room* · Play in this browser**. The
player is now the remote for that room: play/pause, next, the seek bar,
volume, the EQ and the queue all work on the room. You can close the browser;
the room keeps playing.

To get the music back in the browser, click **Play in this browser** (or
pick *Browser* under **Cast to…**).

### 2. Play the same music on several speakers

Put the speakers in **one room**: everything in a room plays in sync.

1. Click **Cast to…**, then the **pencil** next to *Velvet Rooms*. This
   opens *Edit rooms* (the same as *Admin → Velvet Rooms → Rooms*).
2. Under **New room**, type a name (for example *Downstairs*), tick the
   speakers that should play together and click **Create room**.
3. Pick that room under **Cast to…**, as in step 1.

To add a speaker later, use **Move to…** next to it and choose the room. It
joins while the music plays and starts in sync. A **Sonos** can join a room
too: *Add a Sonos…* in the same editor (see
[Sonos speakers in a room](#sonos-speakers-in-a-room)). To play somewhere
alone again, *Move to… → Its own room*; **Split up** puts every speaker of a
room back on its own.

### 3. Play different music in two rooms

Every room has its own queue, its own position, its own EQ and its own
Auto-DJ, all on the server, so rooms can play different music at the same
time. A browser tab controls **one room at a time**, so use one tab or
device per room:

1. In the first tab (or on your laptop), pick room **A** and play the first
   music.
2. Open Velvet in a **second tab** (or on your phone) and pick room **B**.
   A new tab starts with your last queue, so room B first gets that; now
   play an album, a playlist or Auto-DJ in this tab and it replaces room B's
   music.

Both rooms keep playing, also when you close the tabs. With Auto-DJ on, each
room picks its own next songs.

Good to know:

- **Picking a room sends your queue to it.** Picking room B in the tab that
  controls room A *moves* the music: room A stops and room B plays your
  queue. That is why you use a second tab or device for a second room.
- **Picking a room that already plays replaces its music** with your queue.
  A tab that started a room reconnects to it when you reload the page, without
  changing anything.
- **Home Assistant** shows every room as its own media player, so you can
  start and control each room separately there, also by voice (see
  [Home Assistant](home-assistant.md)).

---

## Rooms

The **Rooms** card (in *Admin → Velvet Rooms*) lists every room with its state
(*Idle*, *Playing*, *Paused*, *Stopped*, *Starting…*). Users with the Cast
permission edit rooms in the player too: the **pencil** next to *Velvet Rooms*
in the output picker opens *Edit rooms* with the same actions.

- **Every speaker starts in a room of its own**, named after the speaker.
- **Combine:** under *New room*, enter a name (e.g. *Downstairs*), tick the
  speakers and **Create room**. The speakers leave their old rooms; a room they
  leave keeps playing for the others.
- **Move a speaker:** *Move to…* next to the speaker — another room, or *Its
  own room*.
- **Rename:** edit the room name in place.
- **Split up:** on a room with more than one speaker. Playback in that room
  stops and every speaker goes back to a room of its own.

A speaker belongs to exactly one room. Renaming, moving and volume changes
never interrupt the music on the other speakers; a speaker that joins a playing
room starts in sync at the current position.

---

## Playing from the player

When at least one room exists and you have the Cast permission, the **output
button** in the player bar shows a **Velvet Rooms** section next to *Browser*,
*Server Speaker* and the Sonos rooms. Rooms with more than one speaker show the
count (*Living room (3 speakers)*). A green dot means the room can play now; a
room whose speakers are all offline, untrusted or busy is greyed out.

**Pick a room.** The browser hands its queue over — the current song, its
position, and whether it was playing — pauses its own audio and shows *Playing
in <room>* in the player bar and the queue panel. From now on the player is a
**remote** for that room:

| In the player | Effect on the room |
|---|---|
| Play/pause, next, previous | Sent to the room. *Previous* restarts the song when more than 3 s in. |
| Seek bar | Seeks in the room. |
| Volume slider, mute | Room volume (all speakers move together, keeping their balance). |
| Equalizer (EQ button) | The room's EQ — see [Equalizer per room](#equalizer-per-room). |
| Click a song in the queue | The room jumps to it. |
| Add to queue, play next | Added to the room's queue. |
| Remove songs (one, or a selection) | Removed from the room's queue. Removing the song that plays skips to the next one. |
| Drag to reorder, move a disc, *Shuffle queue*, *Flow*, *Undo* | The room's queue follows; the song that plays is not interrupted. |
| *Clear queue* | Everything but the playing song is removed (all of it when the room has stopped). |
| Play an album, playlist, AI DJ set | The new queue is sent to the room. |
| Auto-DJ on | Switches the room's own Auto-DJ on: when the room starts its last song, Velvet picks the next one and adds it — see below. |

While a room is active the queue panel shows the room's queue. Changes made
elsewhere — a speaker's buttons, another browser — show up in the player within
a second or two. If someone else changed the queue at the moment you edited it,
the player shows *The room's queue was changed elsewhere* and loads the room's
queue again; repeat your edit on that.

**Auto-DJ in a room.** A room has its own Auto-DJ, on the server, and it
plays exactly like Auto-DJ in the web player. When the room starts its last
song, Velvet picks the next one the same way: the same candidate pool and
scoring, **all your Auto-DJ settings** (similar artists on/off, the
collections you picked, minimum rating, track length, keyword filter, genre
whitelist/blacklist, BPM continuity, tolerance and base BPM) and the **same DJ
state**: the artist cooldown (no artist again within 15 songs), the BPM, year
and genre history and the last similar-artist list. Songs it adds carry the
*Auto DJ* tag in the queue. It does not need a browser: the tab can be in
the background or closed, and it works the same whether the music was
started from the browser, Home Assistant or a speaker's own buttons.

- Switching Auto-DJ on in the player while a room is your output, or
  starting music in a room with Auto-DJ on, hands the room your settings and
  your DJ state; it carries on from there, pick after pick.
- Changing an Auto-DJ setting while the room plays applies from its next pick.
- Taking playback back to the browser continues with the state the room
  built up, so the cooldown holds across outputs.
- The setting stays with the room across restarts. A pick that finds nothing
  is tried again after 30 seconds.

**Scrobbles, play counts and statistics.** A room counts what it plays
exactly like the web player counts its own playback, on the server, so it
also works with the tab closed and when the music was started from Home
Assistant or a speaker's buttons:

- The play count and *last played* go up when a song starts; Wrapped
  (listening statistics and the history) records every song, with pauses,
  skips and how long it played.
- After 30 seconds the song is scrobbled to Last.fm, ListenBrainz and
  [multi-scrobbler](multi-scrobbler.md) and sent to the Discord and custom
  webhooks — following the same switches as in the browser: the service must
  be on in the admin panel and linked or switched on in your own settings.
  ListenBrainz and multi-scrobbler also get *playing now* when the song
  starts.
- It all goes to the account of **whoever last controlled the room from
  Velvet** (played, added, skipped, paused …). The room remembers that person
  across restarts; buttons on the speaker itself do not change it. A room that
  nobody controlled from Velvet uses the account that switched its Auto-DJ on;
  otherwise nothing is recorded.
- The Last.fm, ListenBrainz and multi-scrobbler badges in *Playing now* follow the room: orange
  while pending, green once the room scrobbled the song.
- Handing a song from the browser to a room, or taking it back, does not count
  or scrobble it twice. Line-in is not counted or scrobbled.

Reload the page while a room plays and the player reconnects as its remote.

**Take it back:** **Play in this browser** (in the player bar or queue panel),
or pick *Browser* in the output picker. The room stops and the browser
continues at the same song and position. Picking *Server Speaker* or a Sonos
room does the same, then switches to that output.

Radio stations and other streamed URLs do not play in a room: they stay in the
browser (*Radio and podcast streams play in this browser*). If the queue
contains them, they are skipped when the queue is handed over. A room queue
holds at most 10 000 songs; a longer browser queue is sent as a 10 000-song
window around the current song.

---

## What speakers can do

What a speaker offers depends on the device. Velvet supports:

- **Buttons:** play/pause, stop, next, previous, volume and mute, repeat and
  shuffle. *Play* on an idle room resumes what that room last played, also
  after a Velvet restart.
- **Switch:** a speaker with a switch button cycles through the rooms that are
  playing and back to its own room. A speaker that was moved out because it was
  in use elsewhere goes back to its previous room with one press.
- **Now playing:** title, artist, album artist, album, year, track number,
  position and duration. The next song's details go out shortly before it
  starts, so displays change on time.
- **Artwork:** the album art from Velvet's art cache, scaled to what the
  display asks for (never cropped).
- **Colours:** a palette from the artwork, checked for readable contrast.
- **Volume:** a speaker that reports volume but cannot be set from outside is
  shown read-only.
- **Visualizer:** light rings, LED strips and displays get the music as data,
  see [Lights and visualizers](#lights-and-visualizers).

Audio goes out as FLAC, PCM (up to 24-bit) or Opus, in the format the speaker
prefers. Opus is sent only to a speaker that lists it, ahead of FLAC or PCM;
it is lossy (about 128 kbit/s stereo, 64 kbit/s mono) and suits speakers on a
weak Wi-Fi link. Opus is covered by third-party patents for products that are
sold; Velvet is free software and Opus stays optional, since every speaker
also takes FLAC and PCM. Tracks join without gaps.

### Lights and visualizers

A device with the Sendspin *visualizer* role (a speaker with a light ring, a
display, an LED controller, the visualizer in the sendspin-python-cli TUI)
gets the music as data instead of, or next to, the audio. An LED bridge such
as one for LedFx or WLED can use it once it implements that role. Velvet
analyses each room's audio once and sends every device only what it asked for:

| Data | What it is |
|---|---|
| `loudness` | Overall loudness, K-weighted as in broadcast loudness meters (ITU-R BS.1770), −60 to 0 dB |
| `spectrum` | Up to 1024 bars between the frequencies the device picks, on a mel, log or linear scale |
| `f_peak` | The loudest frequency as the ear weighs it (A-weighted) and its level (often a harmonic, not the note being played) |
| `peak` | A hit: drums, a cymbal, any sharp attack, with a strength for the flash |
| `beat` | The musical beat |

Levels follow the Sendspin definitions: 0 dB is a full-scale square wave (a
full-scale sine reads −3 dB), the channels are combined by averaging their
power, the spectrum is unweighted, and every frame stands on its own: nothing
is smoothed over earlier frames, so a device can smooth it the way it likes.

The device chooses the frame rate (up to 60 per second). Every value is
stamped with the moment its audio is heard, on the same clock as the music, so
lights flash on the beat and not when the data arrives. A device that only
shows lights (no speaker) joins a room like any speaker; pause stops its data,
a seek or skip clears what it had buffered.

Beats come from a live beat tracker on the audio. When Velvet's BPM analysis
has a tempo for the song it is used as a guide, which settles whether a song
is felt at 70 or 140 BPM; without it the tracker picks the tempo itself.
Velvet does not mark the first beat of each bar (downbeats).

---

## Line-in (source devices)

Some Sendspin devices capture audio instead of (or next to) playing it: a
turntable preamp, a speaker with an AUX input, a Bluetooth receiver, a
microphone. Velvet can play such an input in any room, in sync on every
speaker there.

**Allow it first.** A source device needs its own, explicit approval: in
**Admin → Velvet Rooms**, a device that offers line-in shows *Allow as
source*. Allowing a speaker to play, or playing on it, never allows its input:
the input is only used after you press that button, and *Stop allowing as
source* takes it back at any time. Only a paired or allowed device can be
allowed as a source. A device whose unpaired access is off (microphones should
ship that way, since anyone on the network could otherwise listen in) has to
be paired first; the device row says so.

**Playing it.** In the player's room picker, a room offers *Play line-in
from Turntable* (the device's name) for every allowed source that is
connected. The room then plays the input instead of its queue: the player bar
shows *Line-in — Turntable* with a **Line-in** badge, and *Stop line-in* (or
pause/stop on the room or on a speaker's buttons) ends it. The queue stays
where it was, paused; resume it or play something new to leave the line-in.
Editing the queue while the line-in plays (remove, move, reorder, add — Auto-DJ
does not top up during a line-in) only changes the queue; it never ends the
line-in. One input plays in one room at a time: starting it in another room
moves it there without interrupting the device's stream.

**Auto-switch.** A device with line sense reports when audio is present (the
needle drops, the TV goes on). With *Start when signal appears* switched on for
that source (off by default), Velvet starts the line-in in the room it last
played in when the signal appears and stops it when the signal goes. Leave it
off for an input with hum on it, which reports a signal all day.

**What you hear.**

- Latency: about half a second for PCM inputs, up to about a second for FLAC
  inputs (the decoder's own buffering), plus each speaker's buffer. Live audio
  gets no extra start-up lead and cannot be seeked.
- The device's clock never matches Velvet's exactly. Velvet measures the input's
  real rate from the audio that arrives and resamples it by at most 1000 ppm
  (0.1 %), inaudibly, so the delay stays the same for hours. It never cuts the audio
  at the device's timestamps; those only anchor the start and show gaps.
- After a network hiccup the room plays a moment of silence and continues at
  the normal delay; audio that arrives late in a burst is dropped, not played
  late.
- A device that is both source and speaker in the same room does not play its
  own input while it streams (it would echo it with the room's delay); it plays
  again when the line-in stops.
- Inputs in PCM (16/24/32-bit) and FLAC are accepted, any sample rate up to
  384 kHz and up to 8 channels (more than two are mixed down to stereo in the
  standard FLAC/WAV channel order). Opus input is not offered. A device that
  starts in a format Velvet cannot play is asked once to start again in
  another; if it sends an unplayable format a second time the line-in stops
  and the admin page shows *unsupported format*.
- Input is bounded: a chunk must be 1–150 ms of audio and no larger than that
  audio uncompressed; a FLAC frame larger than the stream's declared maximum
  block size closes the device's connection. If the decoder stays more than
  3 s behind, Velvet stops the line-in and logs why.

---

## Sonos speakers in a room

A Sonos cannot speak Sendspin and cannot be synced to the sample. It can
**follow** a room: Velvet streams what the room plays to the Sonos as a live
MP3 radio stream and tells the Sonos to play it. Add one under *Rooms* in the
admin page or in the player's room editor (*Add a Sonos…*). The list shows the
Sonos speakers Velvet found on the network (the same discovery as
[Sonos cast](sonos.md)); it only appears while Sonos is enabled in Velvet.

**It follows the room, and Velvet keeps it in line.** A Sonos keeps a few
seconds of buffer of its own, and how long it takes to start varies: right
after a Velvet restart, on a busy server or on Wi-Fi it can be a second or
more. Velvet therefore sends it the room's audio early and **measures** where
the Sonos really is: the Sonos reports how many seconds of the stream it has
played, and the moment that counter ticks over tells Velvet, to within a few
hundredths of a second, which part of the stream it plays right then. Velvet
then shifts the stream so the Sonos plays on the room's timeline.

- **When.** A few seconds after the Sonos starts the stream, then every 5
  seconds for the first three minutes (a Sonos shrinks its start-up buffer in
  jumps of about 0.7 s during that time), then every 30 seconds. A correction
  is heard as one short skip on the Sonos; under 60 ms nothing is changed.
- **Song changes.** A Sonos restarts its position counter when the song title
  in the stream changes. Velvet writes those titles itself and knows exactly
  where each one starts, so it keeps measuring across songs. Where exactly a
  Sonos restarts its counter at a title change is a few hundredths of a
  second off from that spot, so Velvet takes over from the measurement just
  before the change instead of correcting at the change: one fine-tune value
  fits every song.
- **Automatic lead.** The room editor and the admin page show the lead Velvet
  measured (*automatic: 3210 ms ahead*), or *automatic: measuring…* until the
  first measurement. Velvet changes it by itself; it can drop well below a
  second once the Sonos has shrunk its buffer. The Sendspin speakers start that much later on every play,
  seek or skip, so the Sonos hears the beginning too.
- **Your fine-tune** (−1000 to +1000 ms, default 0) is a correction on top of
  the automatic lead, not the lead itself: leave it at 0 unless you still hear
  a difference. The network cannot see the
  Sonos's own sound processing, so set this once by ear: play something with a
  clear beat, listen to a Sendspin speaker and the Sonos together, then type
  the milliseconds or drag the slider. The Sonos still plays late → higher;
  still early → lower. It stays right across restarts because the rest is
  measured.
- If a Sonos does not report its position, Velvet keeps its first guess of
  2 seconds plus the fine-tune and says so in the log.

What to expect:

- **Start.** The Sonos starts when the room starts playing. With a Sonos in
  the room, every play, seek or skip starts the measured lead later on all
  speakers, so the Sonos hears it from the beginning too; the Sonos itself may
  still miss the first moment while it connects.
- **One continuous stream.** Track changes, seek, skip, pause and resume keep
  the same stream: the Sonos never re-buffers for them. While the room is
  paused or stopped the Sonos gets silence; after 30 s Velvet stops it.
- **Taking it back.** If you switch the Sonos to something else in the Sonos
  app, Velvet leaves it alone; the next *play* in the room takes it back.
  Removing the Sonos from the room stops it — only if it still plays the room.
- **Volume and mute** of the room include the Sonos (Sonos volume via its
  own volume control); the editor sets one Sonos's volume like any speaker.
- **Line-in** also reaches the Sonos, the measured lead later on every speaker.
- **Title and cover.** The Sonos shows "*room* · Velvet Rooms" and the current
  artist and title (internet-radio style metadata). A Sonos reads a radio
  stream's cover once, when the stream starts; Velvet gives it an address that
  always answers with the cover of the song playing now, so it shows the
  current cover whenever the Sonos (or its app) loads the cover again.
- A Sonos is in one room at a time; adding it to another room moves it. It
  stays in the room across restarts (by its Sonos id; the address is looked up
  again). A room still needs at least one Sendspin speaker, and holds at most
  8 Sonos speakers.
- **Sonos switched off** in Velvet (*Admin → Sonos*): the Sonos speakers stay
  in their rooms but are dormant — not driven, no extra delay on the Sendspin
  speakers, and a room with only dormant Sonos speakers cannot play. They come
  back on the room's next play, seek or skip after Sonos is switched on.

The stream URL carries a random token that only works while that Sonos is in
the room and Velvet has it playing; it never contains a login. Only devices on
the local network (private LAN addresses) can fetch it; requests from the
Velvet host itself (loopback, e.g. a local reverse proxy) are refused. If Velvet runs on HTTPS only, set
`localHttpPort` (as for Sonos cast) so the Sonos gets a plain-HTTP radio URL.

## Equalizer per room

Every room has its own 8-band equalizer — one per room, not per speaker. You
set it with the **same EQ panel** as in the browser: while a room is your
output, the EQ button opens the panel titled *Equalizer — <room>*, with the
same bands, presets and on/off switch. Changes go to the room:

- **Instant enough.** While the room plays, a change is heard within about a
  second, without stopping or restarting the song. With a Sonos following the
  room it takes as long as that Sonos's measured lead.
- **Stored with the room.** The EQ is kept on the server (with the room, in
  `rooms.json`), so it survives a restart and applies whichever browser — or a
  speaker's own buttons — plays the room. Two browsers on the same room see the
  same EQ.
- **Your browser's EQ stays yours.** The room EQ does not change the EQ the
  browser uses for its own playback. After *Play in this browser* the panel
  shows the browser's EQ again and that applies.
- **Sonos followers hear it too**: they get the room's equalised stream.
- **Line-in is not equalised.** A line-in plays as it comes in; the room EQ
  applies again when the room plays its queue.

**It never clips.** With a boost, the room plays a little quieter overall (by
the highest point of the EQ curve) so the boosted parts fit, and a safety
limiter catches the rare peak that still would not. Off, or every band at 0,
leaves the audio exactly as it was. The bands are the browser's: 60 Hz (low
shelf), 100, 200, 500 Hz, 1, 3, 10 kHz and 14 kHz (high shelf), ±12 dB.

## ReplayGain

Rooms apply ReplayGain on the server, before the audio is sent: from Velvet's
own measurement when there is one, otherwise from the R128 or ReplayGain tags.
When you start a room or add songs from the player, your Loudness
Normalisation settings go along (on/off, track or album mode, preamp), the same
way Server Audio uses them. Gain that would push a song's peak above full scale
is capped, so a room never clips. See [replaygain-info.md](replaygain-info.md).

---

## Current limits

- **Visualizer beats come from live analysis.** Songs with a free tempo or
  without a clear pulse get few or no beats (`peak` still fires on every hit),
  and bar starts (downbeats) are not marked.
- **Crossfade stays in the browser.** Rooms play gapless, without crossfade.
  (The equaliser does work: see [Equalizer per room](#equalizer-per-room).)

---

## Troubleshooting

**No speakers found.**
- Is the speaker on and on the same network (same VLAN) as Velvet?
- Firewall on the Velvet host: allow TCP 8927 and UDP 5353.
- On Wi-Fi: add the speaker by address (see
  [Adding a speaker by address](#adding-a-speaker-by-address)). Velvet also
  uses the sender's address when a speaker's announcement arrives but its
  address record does not.
- Docker: use `network_mode: host`, or connect the speakers by address
  (`ws://velvet-host:8927/sendspin`, or `velvet-host:8927` in apps that ask
  for host and port).
- *Enabled, not running* on the admin page: read the error. `EADDRINUSE`
  means another program uses the port — choose another one.

**The speaker plays from another server.** Another Sendspin server (for
example Music Assistant) took it. Velvet does not fight over it. Click
**Connect** to take it back. The other server can take it again the same way.

**In use elsewhere.** The speaker reported it is busy with another source. It
waits in a room of its own; move it back on the Rooms card or with its switch
button when it is free.

**Not recognised.** See ["Not recognised" after a reset](#not-recognised-after-a-reset).

**A room is greyed out in the player.** None of its speakers can play right
now: they are offline, *New* (not allowed or paired), *Not recognised*, or in
use elsewhere. Check the Speakers card.

**"N songs could not be sent to the room".** Those songs are outside your
folders or no longer exist on disk; the room plays the rest.

**The player says it lost contact with the room.** After several failed
status checks the player gives up being a remote and continues in the browser.
The room itself may still be playing; pick it again in the output picker to
reconnect.

**A speaker says "Waiting for server" after a PC slept or Wi-Fi dropped.**
Velvet calls a paired or allowed speaker back every 30 seconds at its last
address, so it should reconnect within half a minute of being reachable
again. It does not call back a speaker that switched to another server, left
for a reason it did not give, or was disconnected or unpaired on purpose, not
even when the speaker announces itself on the network again; connect it again
from the Speakers card.
If the speaker's address changed, add it by address.

---

## Backup

Velvet's backups include the Velvet Rooms state from `save/sendspin/`:

- `server-key.json` — this server's identity key,
- `trust-store.json` — pairings and allowed speakers,
- `rooms.json` — rooms, queues and what each room last played,
- `known-devices.json` — speakers seen before.

The key and the pairings only work together; a backup holds both or neither.
**If the server key is lost — a fresh install, a deleted `save/` folder — every
speaker has to be paired again**, because the speakers trust the old key.
Restoring a backup brings the key and the pairings back together. See
[backup.md](backup.md).

---

## Privacy

Velvet Rooms runs entirely on your network. Velvet talks only to the speakers
on your LAN: audio, metadata and artwork come from your own library and art
cache. A line-in device's audio goes only to the room you start it in, and only
after you allowed that device as a source. Nothing is sent to the Open Home Foundation, Home Assistant or any other
outside service, and no account is needed.

---

## Credits and legal

Sendspin is an open protocol by the [Open Home Foundation](https://www.openhomefoundation.org/).
Velvet implements the Sendspin protocol (protocol version 1) from the
specification at github.com/Sendspin/spec, published under the Community
Specification License 1.0 — see `COMMUNITY-SPEC-LICENSE-1.0.md` and `NOTICE.md`
in the repository root.

"Sendspin" is a trademark of the Open Home Foundation. Velvet Rooms is not
affiliated with, endorsed by or certified by the Open Home Foundation.

Developer documentation: [API/rooms.md](API/rooms.md) (REST contract),
[dev/sendspin-plan.md](dev/sendspin-plan.md) (design).
