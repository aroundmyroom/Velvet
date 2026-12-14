import { createRequire } from 'node:module';

const VERSION = createRequire(import.meta.url)('../../package.json').version;

export function velvetUserAgent(component) {
  return `Velvet Music Streamer/${VERSION} (${component}; +https://github.com/aroundmyroom/Velvet)`;
}
