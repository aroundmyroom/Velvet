// Since 1 December 2026 Last.fm answers its read methods with error 33 unless the key's owner has
// Last.fm Pro. What Velvet saw is kept per key, so a new key is tried again, and it expires so a
// key whose owner takes Pro starts working without a restart.
export const LASTFM_PRO_REQUIRED = 33;
const REMEMBER_MS = 6 * 60 * 60 * 1000;
const RETRY_MS = 10 * 60 * 1000;
const PROBE_TIMEOUT_MS = 8000;

let _seen = null;
let _probe = null;

export function noteLastfmAnswer(key, proRequired, rememberMs = REMEMBER_MS) {
  if (key) _seen = { key, proRequired, until: Date.now() + rememberMs };
}

const fresh = (key) => Boolean(key) && _seen?.key === key && Date.now() < _seen.until;

/** True when Last.fm recently refused this key for want of Pro. */
export function lastfmProRequired(key) {
  return fresh(key) && _seen.proRequired;
}

/** False when Last.fm refuses this key for want of Pro; asks Last.fm once when that is not known.
 *  A failed probe counts as usable for a while, so an outage does not switch Last.fm off. */
export async function lastfmUsable(key, base = 'https://ws.audioscrobbler.com') {
  if (!key) return false;
  if (!fresh(key)) {
    _probe ??= fetch(`${base}/2.0/?method=artist.getTopTags&artist=Cher&api_key=${encodeURIComponent(key)}&format=json`, { signal: AbortSignal.timeout(PROBE_TIMEOUT_MS) })
      .then(r => r.json())
      .then(j => noteLastfmAnswer(key, j?.error === LASTFM_PRO_REQUIRED))
      .catch(() => noteLastfmAnswer(key, false, RETRY_MS))
      .finally(() => { _probe = null; });
    await _probe;
  }
  return !lastfmProRequired(key);
}
