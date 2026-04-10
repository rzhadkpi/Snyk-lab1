const jwt = require('jsonwebtoken');

// ВРАЗЛИВІСТЬ 3 — Hardcoded Secret Key
// Секрет захардкоджений прямо в коді.
// Якщо репозиторій публічний — зловмисник може підробити будь-який токен
const SECRET = 'abc123';

function generateToken(user) {
  return jwt.sign(
    { id: user.id, role: user.role },
    SECRET,
    { expiresIn: '365d' }  // додаткова проблема: токен живе рік
  );
}

// ВРАЗЛИВІСТЬ 4 — алгоритм 'none' не блокується
// jsonwebtoken 8.3.0 вразливий до атаки "alg:none"
// Зловмисник може надіслати токен без підпису з полем "alg":"none"
// і бібліотека прийме його як валідний
function verifyToken(token) {
  try {
    return jwt.verify(token, SECRET); // не вказано allowedAlgorithms!
  } catch (e) {
    return null;
  }
}

module.exports = { generateToken, verifyToken };