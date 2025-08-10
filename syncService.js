// Very small example sync service: reads append_log.jsonl and POSTs to central server
const fs = require('fs');
const path = require('path');
const axios = require('axios');

const LOG_FILE = path.join(__dirname, 'append_log.jsonl');
const LAST_POS_FILE = path.join(__dirname, '.sync_pos');
const CS_ENDPOINT = process.env.CS_ENDPOINT || 'http://your-central-server.example/api/ingest';

async function syncOnce() {
  if (!fs.existsSync(LOG_FILE)) return;
  const lines = fs.readFileSync(LOG_FILE, 'utf8').split('\n').filter(Boolean);
  let last = 0;
  if (fs.existsSync(LAST_POS_FILE)) last = parseInt(fs.readFileSync(LAST_POS_FILE, 'utf8') || '0', 10);

  for (let i = last; i < lines.length; i++) {
    const line = lines[i];
    try {
      const msg = JSON.parse(line);
      // Post to CS endpoint (idempotent server should handle duplicates)
      await axios.post(CS_ENDPOINT, msg, { timeout: 5000 });
      last = i + 1;
      fs.writeFileSync(LAST_POS_FILE, String(last));
    } catch (err) {
      console.error('sync error at line', i, err.message);
      break; // stop, retry later
    }
  }
}

async function loop() {
  while (true) {
    try { await syncOnce(); } catch (e) { console.error('sync loop err', e.message); }
    // backoff: 5s when online, 30s when failing
    await new Promise(r => setTimeout(r, 5000));
  }
}

loop();