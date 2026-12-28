import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const P = 'text|bg|border(?:-[trblxyse])?|ring|from|via|to|fill|stroke|shadow|outline|decoration|divide|placeholder|accent|caret';
const HEX = new RegExp(\`\\\\b(\${P})-\\\\[#([0-9a-fA-F]{6})\\\\]\`, 'g');
const NAMED = new RegExp(\`\\\\b(\${P})-(red|rose|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|slate|gray|zinc|neutral|stone)-(\\\\d{2,3})\\\\b\`, 'g');
const WARM = ['red', 'rose', 'orange', 'pink', 'fuchsia'];
const GREY = ['slate', 'gray', 'zinc', 'neutral', 'stone', 'blue', 'indigo', 'sky', 'violet', 'purple'];

function token(prefix, kind, light) {
  if (light === 'dark') return prefix === 'text' ? 'vortex-black' : 'vortex-black-3';
  if (kind === 'warm') return 'vortex-red';
  if (kind === 'cool') return 'vortex-yellow';
  return prefix === 'text' ? 'vortex-muted' : 'vortex-platinum';
}

function fromHex(prefix, hex) {
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
  if (0.2126 * r + 0.7152 * g + 0.0722 * b < 75) return token(prefix, 'grey', 'dark');
  const spread = Math.max(r, g, b) - Math.min(r, g, b);
  const kind = spread < 70 ? 'grey' : r > g && r > b ? 'warm' : g > r ? 'cool' : 'grey';
  return token(prefix, kind);
}

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === 'api' ? [] : walk(join(dir, e.name))) : [join(dir, e.name)],
  );
}

let changed = 0;
for (const file of [...walk('src/app'), ...walk('src/components')].filter((f) => f.endsWith('.tsx'))) {
  const before = readFileSync(file, 'utf8');
  const after = before
    .replace(HEX, (_, p, hex) => \`\${p}-\${fromHex(p, hex)}\`)
    .replace(NAMED, (_, p, family, shade) => {
      const kind = WARM.includes(family) ? 'warm' : GREY.includes(family) ? 'grey' : 'cool';
      return \`\${p}-\${token(p, kind, Number(shade) >= 700 ? 'dark' : '')}\`;
    });
  if (after !== before) { writeFileSync(file, after); changed++; console.log(file); }
}
console.log(\`\${changed} files updated\`);