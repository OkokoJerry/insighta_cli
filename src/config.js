'use strict';

const os   = require('os');
const path = require('path');
const fs   = require('fs');
require('dotenv').config();
const CREDS_DIR  = path.join(os.homedir(), '.insighta');
const CREDS_FILE = path.join(CREDS_DIR, 'credentials.json');
const BASE_URL   = process.env.INSIGHTA_API || 'https://insighta-backend-ten.vercel.app';

function loadCredentials() {
  try {
    return JSON.parse(fs.readFileSync(CREDS_FILE, 'utf8'));
  } catch {
    return null;
  }
}

function saveCredentials(data) {
  fs.mkdirSync(CREDS_DIR, { recursive: true });
  fs.writeFileSync(CREDS_FILE, JSON.stringify(data, null, 2), { mode: 0o600 });
}

function clearCredentials() {
  try { fs.unlinkSync(CREDS_FILE); } catch {}
}

module.exports = { BASE_URL, loadCredentials, saveCredentials, clearCredentials };
