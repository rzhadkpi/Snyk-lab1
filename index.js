const express    = require('express');
const _          = require('lodash');
const serialize  = require('serialize-javascript');
const { getUserByName } = require('./db');
const { verifyToken }   = require('./auth');
const { readFile, convertFile } = require('./fileHandler');

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// --- ВРАЗЛИВІСТЬ 1: SQL Injection ---
app.get('/user', (req, res) => {
  getUserByName(req.query.name, (err, results) => {
    res.json(results);
  });
});

// --- ВРАЗЛИВІСТЬ 2: XSS (Cross-Site Scripting) ---
// Атака: ?name=<script>document.cookie</script>
// Вхід вставляється прямо в HTML без санітизації
app.get('/hello', (req, res) => {
  const name = req.query.name || 'World';
  res.send(`<html><body><h1>Hello, ${name}!</h1></body></html>`);
});

// --- ВРАЗЛИВІСТЬ 3: Prototype Pollution через lodash ---
// Атака: POST body = { "__proto__": { "isAdmin": true } }
// Забруднює прототип Object для всього застосунку
app.post('/merge', (req, res) => {
  const result = _.merge({}, req.body);
  res.json(result);
});

// --- ВРАЗЛИВІСТЬ 4: Path Traversal ---
app.get('/file', (req, res) => {
  try {
    const content = readFile(req.query.name);  // без валідації!
    res.send(content);
  } catch (e) {
    res.status(500).send(e.message);
  }
});

// --- ВРАЗЛИВІСТЬ 5: RCE через exec ---
app.post('/convert', (req, res) => {
  try {
    convertFile(req.body.filename);  // пряме виконання команди!
    res.send('Done');
  } catch (e) {
    res.status(500).send(e.message);
  }
});

// --- ВРАЗЛИВІСТЬ 6: Відкритий редирект ---
// Атака: /redirect?url=https://evil.com/fake-login
// Використовується для фішингу — виглядає як ваш домен
app.get('/redirect', (req, res) => {
  res.redirect(req.query.url);  // абсолютно будь-яка URL!
});

// --- ВРАЗЛИВІСТЬ 7: eval() — виконання довільного коду ---
// Атака: ?code=require('child_process').execSync('whoami')
app.get('/calc', (req, res) => {
  const result = eval(req.query.code);  // критична небезпека!
  res.send(String(result));
});

// --- ВРАЗЛИВІСТЬ 8: serialize-javascript 1.7.0 ---
// Вразлива версія дозволяє XSS через серіалізацію даних для клієнта
app.get('/data', (req, res) => {
  const userData = { name: req.query.name, role: 'user' };
  res.send(`<script>var data = ${serialize(userData)}</script>`);
});

app.listen(3000, () => console.log('Vulnerable server on :3000'));