// SQLite helper: stores messages and computes latest positions
const sqlite3 = require('sqlite3');
const { open } = require('sqlite');
const path = require('path');
let db;

async function initDb() {
  db = await open({ filename: path.join(__dirname, 'ftcu_local.db'), driver: sqlite3.Database });
  await db.exec(`
    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      msg_id TEXT,
      tracker_id TEXT,
      ts INTEGER,
      lat REAL,
      lon REAL,
      payload TEXT
    );
  `);
  await db.exec(`
    CREATE TABLE IF NOT EXISTS positions (
      tracker_id TEXT PRIMARY KEY,
      ts INTEGER,
      lat REAL,
      lon REAL
    );
  `);
}

async function saveMessage(msg) {
  await db.run(
    'INSERT INTO messages (msg_id, tracker_id, ts, lat, lon, payload) VALUES (?, ?, ?, ?, ?, ?)',
    [msg.msgId || null, msg.trackerId, Date.parse(msg.timestamp), msg.lat, msg.lon, JSON.stringify(msg)]
  );
  // upsert latest position
  await db.run(
    `INSERT INTO positions (tracker_id, ts, lat, lon) VALUES (?, ?, ?, ?) 
     ON CONFLICT(tracker_id) DO UPDATE SET ts=excluded.ts, lat=excluded.lat, lon=excluded.lon;
    `,
    [msg.trackerId, Date.parse(msg.timestamp), msg.lat, msg.lon]
  );
}

async function latestPositions() {
  const rows = await db.all('SELECT tracker_id, ts, lat, lon FROM positions');
  return rows.map(r => ({ trackerId: r.tracker_id, ts: r.ts, lat: r.lat, lon: r.lon }));
}

module.exports = { initDb, saveMessage, latestPositions };