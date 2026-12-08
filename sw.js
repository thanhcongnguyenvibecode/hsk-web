import { CACHE_NAME } from './js/cache.js';

const root = new URL('./', self.location.href);
const index = new URL('index.html', root);
const dataPath = new URL('data/', root).href;
const audioCache = 'hsk-audio-v1';
// Sentence audio: jsDelivr first, GitHub raw (same tag) when jsDelivr refuses the oversized package.
const audioPaths = ['https://cdn.jsdelivr.net/gh/no7z/hsk-sentences-audio@v1.2.2/',
  'https://raw.githubusercontent.com/no7z/hsk-sentences-audio/v1.2.2/'];
let audioWrites = Promise.resolve();
const shell = new Set([
  'index.html', 'css/tokens.css', 'css/base.css', 'css/components.css', 'css/phone.css', 'manifest.webmanifest',
  'js/main.js', 'js/theme.js', 'js/glass.js', 'js/tab-indicator.js', 'js/app.js', 'js/account-menu.js', 'js/ui.js', 'js/audio.js', 'js/cache.js', 'js/data.js',
  'js/sentences.js', 'js/word-popover.js',
  'js/grammar.js', 'js/order.js',
  'js/word-levels.js', 'js/firebase-config.js', 'js/srs.js', 'js/store.js', 'js/sync.js',
  'views/home/home.html', 'views/home/home.css', 'views/home/home.js',
  'views/learn/learn.html', 'views/learn/learn.css', 'views/learn/learn.js',
  'views/grammar/grammar.html', 'views/grammar/grammar.css', 'views/grammar/grammar.js',
  'views/practice/practice.html', 'views/practice/practice.css', 'views/practice/practice.js', 'views/practice/distractors.js',
  'views/dialogue/dialogue.html', 'views/dialogue/dialogue.css', 'views/dialogue/dialogue.js',
  'views/dict/dict.html', 'views/dict/dict.css', 'views/dict/dict.js',
  'views/settings/settings.html', 'views/settings/settings.css', 'views/settings/settings.js',
  'island.html', 'css/island.css', 'js/island.js',
  'island-auth.html', 'js/island-auth.js',
  'icons/favicon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png'
].map(path => new URL(path, root).href));

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll([...shell].map(url => new Request(url, { cache: 'reload' })));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith('hsk-web-') && key !== CACHE_NAME)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

async function remember(cache, key, response) {
  if (response.ok || response.type === 'opaque') {
    try {
      await cache.put(key, response.clone());
    } catch {}
  }
  return response;
}

// App code and pages: always try the network so updates reach installed apps
// without bumping CACHE_NAME; fall back to the cached copy when offline.
async function networkFirst(request, key = request) {
  const cache = await caches.open(CACHE_NAME);
  try {
    const response = await fetch(request, { cache: 'no-cache' });
    if (response.ok) return remember(cache, key, response);
    return (await cache.match(key)) || response;
  } catch (error) {
    const cached = await cache.match(key);
    if (cached) return cached;
    throw error;
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request);
  return cached || remember(cache, request, await fetch(request));
}

async function cacheAudio(request) {
  const cache = await caches.open(audioCache);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) {
    const copy = response.clone();
    audioWrites = audioWrites.then(async () => {
      await cache.put(request, copy);
      const entries = await cache.keys();
      await Promise.all(entries.slice(0, Math.max(0, entries.length - 400)).map(key => cache.delete(key)));
    }).catch(() => {});
    await audioWrites;
  }
  return response;
}

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  const shellURL = new URL(url);
  shellURL.search = '';
  if (url.origin === root.origin
      && (url.pathname === index.pathname || (request.mode === 'navigate' && url.pathname === root.pathname))) {
    event.respondWith(networkFirst(request, index));
  } else if (shell.has(shellURL.href)) {
    // Versioned markup fetches share the precached, unversioned shell entry offline.
    event.respondWith(networkFirst(request, shellURL.href));
  } else if (url.href.startsWith(new URL('dialogues/audio/', dataPath).href)) {
    // Cache a complete file even when an audio element asks for a byte range.
    const headers = new Headers(request.headers);
    headers.delete('Range');
    event.respondWith(cacheAudio(new Request(request, { headers })));
  } else if (request.mode === 'cors' && audioPaths.some(path => url.href.startsWith(path))) {
    event.respondWith(cacheAudio(request));
  } else if (url.href.startsWith(dataPath)
      || url.origin === 'https://fonts.googleapis.com' || url.origin === 'https://fonts.gstatic.com') {
    event.respondWith(cacheFirst(request));
  }
});
