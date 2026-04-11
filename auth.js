const jwt = require('jsonwebtoken');
const crypto = require('crypto');

// ВИПРАВЛЕННЯ: Hardcoded Secret — генеруємо з env змінної
const SECRET = process.env.JWT_SECRET || crypto.randomBytes(64).toString('hex');

function generateToken(user) {
  return jwt.sign(
    { id: user.id, role: user.role },
    SECRET,
    { 
      expiresIn: '1h',
      algorithm: 'HS256'  // явно вказуємо алгоритм
    }
  );
}

function verifyToken(token) {
  try {
    return jwt.verify(token, SECRET, { algorithms: ['HS256'] });
  } catch (e) {
    return null;
  }
}

module.exports = { generateToken, verifyToken };