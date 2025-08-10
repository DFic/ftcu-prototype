#!/bin/bash
# Simple start script for development
npm install
# run server in background
nohup node server.js > ftcu-server.log 2>&1 &
nohup node syncService.js > ftcu-sync.log 2>&1 &

echo "FTCU services started (server + sync)"