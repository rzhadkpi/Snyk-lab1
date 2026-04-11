const express = require('express');
const helmet = require('helmet');
const _ = require('lodash');
const serialize = require('serialize-javascript');
const he = require('he');
const validator = require('validator');
const { getUserByName } = require('./db');
const { readFile, convertFile } = require('./fileHandler');

const app = express();
app.use(helmet());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/user', (req, res) => {
  const name = typeof req.query.name === 'string' ? validator.escape(req.query.name) : '';
  getUserByName(name, (err, results) => {
    if (err) return res.status(500).send('Error');
    res.json(results);
  });
});

app.get('/hello', (req, res) => {
  const raw = req.query.name;
  if (typeof raw !== 'string') {
    return res.type('text/html').send('<html><body><h1>Hello, World!</h1></body></html>');
  }
  const safeName = validator.escape(he.encode(raw));
  res.type('text/html').send('<html><body><h1>Hello, ' + safeName + '!</h1></body></html>');
});

app.post('/merge', (req, res) => {
  const safe = JSON.parse(JSON.stringify(req.body));
  const result = _.merge({}, safe);
  res.json(result);
});

app.get('/file', (req, res) => {
  try {
    const content = readFile(req.query.name);
    res.type('text/plain').send(content);
  } catch (e) {
    res.status(403).send('Access denied');
  }
});

app.post('/convert', (req, res) => {
  try {
    convertFile(req.body.filename);
    res.send('Done');
  } catch (e) {
    res.status(400).send('Invalid request');
  }
});

const ALLOWED_URLS = ['https://example.com', 'https://google.com'];
app.get('/redirect', (req, res) => {
  if (typeof req.query.url === 'string' && ALLOWED_URLS.includes(req.query.url)) {
    res.redirect(req.query.url);
  } else {
    res.status(400).send('Invalid URL');
  }
});

app.get('/calc', (req, res) => {
  const num = parseInt(req.query.num, 10);
  if (isNaN(num)) return res.status(400).send('Invalid input');
  res.send(String(num * 2));
});

app.get('/data', (req, res) => {
  const raw = req.query.name;
  const safeName = typeof raw === 'string' ? validator.escape(he.encode(raw)) : '';
  const userData = { name: safeName, role: 'user' };
  const script = '<script>var data = ' + serialize(userData) + '</script>';
  res.type('text/html').send(script);
});

app.listen(3000, () => console.log('Safe server on :3000'));