const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const excludes = new Set(['node_modules', 'dist', '.git', '.gitignore', '*.log', 'cathedral-game.tar.gz']);

function shouldExclude(filePath) {
  const base = path.basename(filePath);
  if (excludes.has(base)) return true;
  for (const excl of excludes) {
    if (filePath.includes('/' + excl + '/') || filePath.startsWith(excl + '/')) return true;
  }
  return false;
}

function walk(dir) {
  let entries = [];
  const items = fs.readdirSync(dir, { withFileTypes: true });
  for (const item of items) {
    const fullPath = path.join(dir, item.name);
    if (item.isDirectory()) {
      if (!shouldExclude(fullPath)) {
        entries.push(...walk(fullPath));
      }
    } else {
      if (!shouldExclude(fullPath)) {
        entries.push(fullPath);
      }
    }
  }
  return entries;
}

const files = walk('.');
console.log('Files to include:', files.length);
" 2>&1
