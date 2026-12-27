import { readFileSync } from 'node:fs';

const files = {
  en: new URL('../src/messages/en.json', import.meta.url),
  ar: new URL('../src/messages/ar.json', import.meta.url),
};

function flatten(value, prefix = '', output = {}) {
  for (const [key, item] of Object.entries(value)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (item && typeof item === 'object' && !Array.isArray(item)) {
      flatten(item, path, output);
    } else {
      output[path] = item;
    }
  }
  return output;
}

function placeholders(value) {
  return [...value.matchAll(/\\{([a-zA-Z_][\\w]*)(?:\\s*,|\\s*\\})/g)]
    .map((match) => match[1])
    .sort();
}

const messages = Object.fromEntries(
  Object.entries(files).map(([locale, url]) => [
    locale,
    flatten(JSON.parse(readFileSync(url, 'utf8'))),
  ]),
);

const errors = [];
const enKeys = Object.keys(messages.en).sort();
const arKeys = Object.keys(messages.ar).sort();

for (const key of enKeys) {
  if (!(key in messages.ar)) errors.push(`Arabic translation missing: ${key}`);
}
for (const key of arKeys) {
  if (!(key in messages.en)) errors.push(`English translation missing: ${key}`);
}

for (const [key, value] of Object.entries(messages.ar)) {
  if (typeof value !== 'string' || value.trim().length === 0) {
    errors.push(`Arabic translation is empty or not a string: ${key}`);
    continue;
  }
  if (typeof messages.en[key] === 'string') {
    const expected = placeholders(messages.en[key]);
    const actual = placeholders(value);
    if (expected.join('|') !== actual.join('|')) {
      errors.push(
        `Interpolation mismatch at ${key}: en=[${expected.join(', ')}], ar=[${actual.join(', ')}]`,
      );
    }
  }
}

if (errors.length) {
  console.error('Localization contract failed:');
  for (const error of errors) console.error(`- ${error}`);
  process.exitCode = 1;
} else {
  console.log(`Localization contract passed: ${enKeys.length} matching keys; all Arabic values and interpolation tokens are valid.`);
}
