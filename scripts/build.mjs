import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadCards, loadFeynman, loadTemplates } from './lib/cards.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'docs', 'data');
const generatedAt = new Date().toISOString();

function writeJson(name, value) {
  fs.writeFileSync(path.join(outDir, name), JSON.stringify(value, null, 2) + '\n', 'utf8');
}

try {
  const cards = loadCards(root);
  const notes = loadFeynman(root);
  const templates = loadTemplates(root);
  fs.mkdirSync(outDir, { recursive: true });

  writeJson('cards.json', { generatedAt, count: cards.length, cards });
  writeJson('feynman.json', { generatedAt, count: notes.length, notes });
  writeJson('templates.json', { generatedAt, templates });

  console.log(`✔ 问题卡 ${cards.length} 张，费曼笔记 ${notes.length} 篇 → docs/data/*.json`);
  if (cards.length === 0) console.warn('⚠ cards/ 里还没有问题卡');
} catch (error) {
  console.error(`✘ 构建失败：${error.message}`);
  process.exitCode = 1;
}
