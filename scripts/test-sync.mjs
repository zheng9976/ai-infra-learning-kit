import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import * as srs from '../docs/srs.js';

const source = readFileSync(new URL('../docs/app.js', import.meta.url), 'utf8')
  .replace(/^import .*$/m, '')
  .replace(/^init\(\);/m, `
    updateSyncStatus = refreshAfterSync = () => {};
    Object.assign(globalThis, { state, syncNow, syncSoon });
  `);

let sha = 0;
let content;
let pause;
let conflicts = 0;
let writes = 0;
async function fetch(url, options) {
  if (!options.method) {
    return sha ? Response.json({ sha: String(sha), content }) : new Response(null, { status: 404 });
  }
  writes++;
  const body = JSON.parse(options.body);
  if (pause) await pause();
  if (body.sha !== (sha ? String(sha) : undefined)) {
    conflicts++;
    return new Response(null, { status: 409 });
  }
  content = body.content;
  return Response.json({ content: { sha: String(++sha) } });
}

function device() {
  const env = { ...srs, fetch, location: { host: 'test' }, localStorage: { setItem() {} },
    TextEncoder, TextDecoder, btoa, atob, AbortSignal, setTimeout, clearTimeout };
  vm.runInNewContext(source, env);
  Object.assign(env.state.settings, { owner: 'test', repo: 'test', token: 'mock' });
  return {
    grade(id, grade, t) {
      const cards = env.state.progress.cards;
      cards[id] = srs.gradeCard(cards[id], grade, t);
      env.syncSoon();
    },
    sync: () => env.syncNow({ silent: true }),
    state: env.state,
  };
}

const cards = () => JSON.parse(atob(content)).cards;
const a = device();
const b = device();
a.grade('x', 2, 100);
b.grade('y', 1, 200);
await Promise.all([a.sync(), b.sync()]);
assert.equal(conflicts, 1);
assert.deepEqual(Object.keys(cards()).sort(), ['x', 'y']);
await b.sync();
await a.sync();
a.grade('x', 0, 300);
b.grade('x', 3, 400);
await a.sync();
await b.sync();
assert.deepEqual(cards().x.history.map(e => e.g), [2, 0, 3]);
assert.equal(cards().x.lapses, 1);

a.grade('y', 3, 500);
pause = async () => {
  pause = null;
  a.grade('z', 2, 600);
  await a.sync();
};
await a.sync();
assert.equal(cards().z.lastReview, 600);
const before = writes;
await a.sync();
assert.equal(writes, before);
content = '';
await a.sync();
assert.match(a.state.syncError, /不完整/);
content = btoa('{}');
await a.sync();
assert.match(a.state.syncError, /格式异常/);
assert.equal(writes, before);
console.log('sync tests passed');

const card = { id: 'x', file: 'cards/x.md', sha: 'a'.repeat(40), question: 'test' };
let deletes = 0;
const env = {
  ...srs, navigator: { onLine: true }, confirm: () => true, AbortSignal,
  localStorage: { setItem() {} },
  fetch: async (url, options) => {
    assert.equal(url, 'https://api.github.com/repos/test/test/contents/cards/x.md');
    assert.equal(options.method, 'DELETE');
    assert.equal(JSON.parse(options.body).sha, card.sha);
    return new Response(null, { status: ++deletes === 1 ? 409 : 200 });
  },
};
vm.runInNewContext(source + '\ntoast = () => {};', env);
Object.assign(env.state.settings, { owner: 'test', repo: 'test', token: 'mock' });
env.state.tab = 'settings';
env.state.cards = [card];
env.state.progress.cards.x = srs.gradeCard(undefined, 2);
await env.deleteCard({ ...card, file: 'cards/../x.md' }, {});
assert.equal(deletes, 0);
await env.deleteCard(card, {});
assert.equal(env.state.cards.length, 1);
await env.deleteCard(card, {});
assert.equal(env.state.cards.length, 0);
assert.equal(env.state.progress.cards.x.reps, 1);
console.log('delete tests passed');
