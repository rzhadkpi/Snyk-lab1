const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

// ВИПРАВЛЕННЯ: Path Traversal
function readFile(filename) {
  const uploadsDir = path.resolve('./uploads');
  const filePath = path.resolve('./uploads/', filename);
  if (!filePath.startsWith(uploadsDir + path.sep)) {
    throw new Error('Access denied');
  }
  return fs.readFileSync(filePath, 'utf8');
}

// ВИПРАВЛЕННЯ: Command Injection — execFileSync з масивом
function convertFile(filename) {
  if (!/^[a-zA-Z0-9_\-]+\.(jpg|png|gif)$/.test(filename)) {
    throw new Error('Invalid filename');
  }
  execFileSync('convert', [
    path.join('./uploads', filename),
    './output/result.png'
  ]);
}

module.exports = { readFile, convertFile };