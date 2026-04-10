const mysql = require('mysql');

const connection = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',          // ВРАЗЛИВІСТЬ: пустий пароль
  database: 'users_db'
});

// ВРАЗЛИВІСТЬ 1 — SQL Injection
// Запит будується через конкатенацію рядків без екранування
// Атака: username = "admin' OR '1'='1"
// → SELECT * FROM users WHERE name='admin' OR '1'='1'  (обходить авторизацію)
function getUserByName(username, callback) {
  const query = "SELECT * FROM users WHERE name='" + username + "'";
  connection.query(query, callback);
}

// ВРАЗЛИВІСТЬ 2 — SQL Injection у числовому полі
// Атака: id = "1 OR 1=1"
function getUserById(id, callback) {
  const query = "SELECT * FROM users WHERE id=" + id;
  connection.query(query, callback);
}

module.exports = { getUserByName, getUserById };