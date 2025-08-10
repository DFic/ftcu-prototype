# FTCU Prototype

Run locally on a laptop to simulate the Field Tracking Control Unit.

## Quick start

1. Install Node 16+ and git
2. Clone repo
3. Run: `npm install`
4. Start: `npm start` (or `./scripts/start-ftcu.sh`)
5. Open http://localhost:3000

Trackers should POST JSON to `http://<ftcu-ip>:3000/api/track` with body:

```json
{ "msgId": "uuid", "trackerId": "tracker-123", "timestamp": "2025-08-09T12:34:56Z", "lat": 52.1, "lon": -6.3 }
```

Sync service will attempt to forward appended messages to the CS endpoint set in `CS_ENDPOINT` env var.
```

---

## Next steps I can implement for you
- Hook this prototype to an actual Cesium map (add CesiumJS into `public/index.html`).
- Replace SQLite with local PostgreSQL and demonstrate WAL shipping.
- Add authentication and TLS for ingestion endpoints.
- Create systemd unit files for auto-start.
- Create a Dockerfile to containerize the FTCU stack.

Tell me which you'd like me to scaffold next and I will add it to the repo.