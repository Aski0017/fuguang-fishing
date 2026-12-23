'use strict';
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const src = path.join(root, 'dist');
const out = path.join(root, 'build', 'web');

fs.mkdirSync(out, { recursive: true });
for (const name of ['index.html', 'art.js', 'game.js', 'pond.css']) {
  const code = fs.readFileSync(path.join(src, name), 'utf8');
  fs.writeFileSync(path.join(out, name), code.replaceAll('.png', '.webp'));
}
for (const name of ['ember.gif', 'echo.wav', 'brook.mp3']) {
  fs.copyFileSync(path.join(src, name), path.join(out, name));
}
for (const [prefix, count] of [['lake', 3], ['fish', 8]]) {
  for (let i = 0; i < count; i++) {
    const name = prefix + i + '.webp';
    fs.copyFileSync(path.join(root, 'webp', name), path.join(out, name));
  }
}
console.log('WebP build ready', out);
