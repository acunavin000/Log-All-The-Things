const express = require('express');
const fs = require('fs');
const app = express();

const LOG_FILE = './server.log';

app.use((req, res, next) => {
  const Agent = req.headers['user-agent'].replace(/,/g, '');
  const Time = new Date().toISOString();
  const Method = req.method;
  const Resource = req.originalUrl;
  const Version = `HTTP/${req.httpVersion}`;
  const Status = 200; // per instructions, assume 200

  const logLine = `${Agent},${Time},${Method},${Resource},${Version},${Status}`;

  console.log(logLine);

  // ✅ FIX: provide a callback
  fs.appendFile(LOG_FILE, logLine + '\n', (err) => {
    // For this exercise, we’ll just ignore errors
    // but you could log them if you want
  });

  next();
});

app.get('/', (req, res) => {
  res.status(200).send('ok');
});

app.get('/logs', (req, res) => {
  fs.readFile(LOG_FILE, 'utf8', (err, data) => {
    if (err || !data.trim()) {
      return res.status(200).json([]);
    }

    const logs = data
      .trim()
      .split('\n')
      .map((line) => {
        const [Agent, Time, Method, Resource, Version, Status] = line.split(',');
        return {
          Agent,
          Time,
          Method,
          Resource,
          Version,
          Status: Number(Status),
        };
      });

    res.status(200).json(logs);
  });
});

module.exports = app;
