import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';

const page = (name) => readFileSync(new URL(`../${name}`, import.meta.url), 'utf8');

/** Where the page sends a browser that opened this address. */
function sentTo(address) {
  const script = page('index.html').match(/<script>([\s\S]*?)<\/script>/)[1];
  const { pathname, search, hash } = new URL(address);
  let target;
  const replace = (to) => {
    target = new URL(to, address).href;
  };
  runInNewContext(script, { location: { pathname, search, hash, replace } });
  return target;
}

const site = 'https://keeganbrown.github.io';
const cases = {
  '/whiteout/': '/paintfall/',
  '/whiteout': '/paintfall/',
  '/whiteout/?level=5&seed=2#top': '/paintfall/?level=5&seed=2#top',
  '/whiteout/privacy.html': '/paintfall/privacy.html',
  '/whiteout/a/whiteout/b': '/paintfall/a/whiteout/b',
};
for (const [from, to] of Object.entries(cases)) {
  test(`${from} goes to ${to}`, () => assert.equal(sentTo(site + from), site + to));
}

test('addresses inside the old game are forwarded too', () => {
  assert.equal(page('404.html'), page('index.html'));
});

test('without scripts, the page still leads to the game', () => {
  assert.match(page('index.html'), /<noscript>.*url=https:\/\/keeganbrown\.github\.io\/paintfall\//s);
  assert.match(page('index.html'), /<a href="https:\/\/keeganbrown\.github\.io\/paintfall\/">/);
});
