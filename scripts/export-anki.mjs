import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadCards } from './lib/cards.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'dist');
const outFile = path.join(outDir, 'anki-ai-infra.tsv');

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function mdToHtml(md) {
  let s = esc(String(md ?? '').replace(/\r\n?/g, '\n'));
  const parts = s.split('```');
  s = parts
    .map((part, index) => {
      if (index % 2 === 0) {
        return part
          .replace(/`([^`\n]+)`/g, '<code>$1</code>')
          .replace(/\*\*([^*\n]+)\*\*/g, '<b>$1</b>')
          .replace(/\n/g, '<br>');
      }
      const nl = part.indexOf('\n');
      const code = nl >= 0 ? part.slice(nl + 1) : part;
      return `<pre><code>${code.replace(/\n/g, '<br>')}</code></pre>`;
    })
    .join('');
  return s;
}

const clean = (s) => String(s ?? '').replace(/\t/g, ' ').replace(/\r?\n/g, ' ');

try {
  const cards = loadCards(root);
  const lines = [
    '#separator:Tab',
    '#html:true',
    '#notetype:Basic',
    '#deck:AI Infra::问题卡',
    '#columns:Front\tBack\tTags',
    '#tags column:3',
  ];

  for (const card of cards) {
    const tags = ['ai-infra', ...card.tags.map((t) => t.replace(/\s+/g, '_'))].join(' ');
    lines.push([mdToHtml(card.question), mdToHtml(card.answer), clean(tags)].join('\t'));
  }

  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(outFile, lines.join('\n') + '\n', 'utf8');
  console.log(`✔ 已导出 ${cards.length} 张卡片 → ${path.relative(root, outFile)}`);
} catch (error) {
  console.error(`✘ 导出失败：${error.message}`);
  process.exitCode = 1;
}
