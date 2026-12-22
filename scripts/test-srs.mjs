import assert from 'node:assert/strict';
import { AGAIN_MS, DAY_MS, dayKey, gradeCard, mergeStates } from '../docs/srs.js';

const t0 = Date.UTC(2026, 0, 1, 4, 0, 0);

// 新卡：记得 → 1 天，ease 不变
let s = gradeCard(undefined, 2, t0);
assert.equal(s.interval, 1);
assert.equal(s.reps, 1);
assert.equal(s.ease, 2.5);
assert.equal(s.due, t0 + DAY_MS);
assert.equal(s.introducedAt, t0);
assert.equal(s.history.length, 1);

// 第二次记得 → 6 天；第三次 → 6 × 2.5 = 15 天
s = gradeCard(s, 2, t0 + DAY_MS);
assert.equal(s.interval, 6);
assert.equal(s.reps, 2);
s = gradeCard(s, 2, t0 + 7 * DAY_MS);
assert.equal(s.interval, 15);
assert.equal(s.reps, 3);

// 忘记 → 10 分钟后重来，lapses+1，ease 降低，reps 清零
const forgotten = gradeCard(s, 0, t0 + 22 * DAY_MS);
assert.equal(forgotten.reps, 0);
assert.equal(forgotten.interval, 0);
assert.equal(forgotten.lapses, 1);
assert.equal(forgotten.due, t0 + 22 * DAY_MS + AGAIN_MS);
assert.ok(Math.abs(forgotten.ease - 2.3) < 1e-9);

// 忘了之后再次记得 → 重新从 1 天开始
const relearned = gradeCard(forgotten, 2, t0 + 23 * DAY_MS);
assert.equal(relearned.interval, 1);
assert.equal(relearned.reps, 1);

// 简单：新卡给 2 天，ease +0.1
const easy = gradeCard(undefined, 3, t0);
assert.equal(easy.interval, 2);
assert.equal(easy.ease, 2.6);
assert.equal(gradeCard(easy, 3, t0 + 2 * DAY_MS).interval, 8);
assert.equal(gradeCard(undefined, 1, t0).interval, 1);
assert.equal(gradeCard(undefined, 1, t0).ease, 2.36);

// 不修改传入对象
const before = JSON.stringify(easy);
gradeCard(easy, 0, t0 + 1000);
assert.equal(JSON.stringify(easy), before);

// 合并：共同历史不重复计分
const older = gradeCard(undefined, 2, t0);
const newer = gradeCard(older, 3, t0 + DAY_MS);
assert.equal(mergeStates(older, newer).due, newer.due);
assert.equal(mergeStates(newer, older).lastReview, newer.lastReview);
assert.equal(mergeStates(null, null), null);
assert.equal(mergeStates(newer, null).reps, newer.reps);

assert.match(dayKey(Date.now()), /^\d{4}-\d{2}-\d{2}$/);


const left = gradeCard(s, 1, t0 + 10 * DAY_MS);
const right = gradeCard(s, 2, t0 + 10 * DAY_MS);
const merged = mergeStates(left, right);
assert.deepEqual(merged, mergeStates(right, left));
assert.deepEqual(merged, mergeStates(merged, right));
assert.equal(merged.history.length, s.history.length + 2);

const legacy = { ...s, history: s.history.slice(1).map(({ t, g }) => ({ t, g })) };
const upgraded = mergeStates(legacy, gradeCard(legacy, 2, t0 + 12 * DAY_MS));
assert.equal(upgraded.reps, legacy.reps + 1);
assert.deepEqual(mergeStates(legacy, upgraded), upgraded);

console.log('✔ srs tests passed');
