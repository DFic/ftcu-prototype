// Minimal Node.js server for FTCU prototype
const express = require('express');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');
const { initDb, saveMessage, latestPositions } = require('./db');
const morgan = require('morgan');

const APP_PORT = process.env.PORT || 3000;
const LOG_FILE = path.join(__dirname, 'append_log.jsonl');

const app = express();
app.use(morgan('dev'));
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// Ensure log exists
if (!fs.existsSync(LOG_FILE)) fs.writeFileSync(LOG_FILE, '', { flag: 'a' });

initDb();

// Tracker POST endpoint (Trackers send position here)
app.post('/api/track', async (req, res) => {
  try {
    const msg = req.body;
    // Basic validation
    if (!msg.trackerId || !msg.timestamp || !msg.lat || !msg.lon) {
      return res.status(400).json({ error: 'missing fields' });
    }

    // Append to append-only log (safe, resumeable)
    const line = JSON.stringify(msg);
    fs.appendFileSync(LOG_FILE, line + '\n');

    // Persist into local DB
    await saveMessage(msg);

    return res.json({ ok: true });
  } catch (err) {
    console.error('ingest error', err);
    return res.status(500).json({ error: 'ingest failed' });
  }
});

// Return latest positions
app.get('/api/positions', async (req, res) => {
  const rows = await latestPositions();
  res.json(rows);
});

app.listen(APP_PORT, () => {
  console.log(`FTCU prototype listening on port ${APP_PORT}`);
});