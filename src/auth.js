'use strict';

const http   = require('http');
const crypto = require('crypto');
const axios  = require('axios');
const open   = require('open');
const ora    = require('ora');
const chalk  = require('chalk');
const { BASE_URL, saveCredentials, clearCredentials, loadCredentials } = require('./config');

function base64urlEncode(buf) {
  return buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
}

function generatePKCE() {
  const verifier  = base64urlEncode(crypto.randomBytes(32));
  const challenge = base64urlEncode(crypto.createHash('sha256').update(verifier).digest());
  return { verifier, challenge };
}

async function login() {
  const state      = crypto.randomBytes(16).toString('hex');
  const { verifier, challenge } = generatePKCE();
  const port       = 9876;
  const redirectUri = `http://localhost:${port}/callback`;

  return new Promise((resolve, reject) => {
    const server = http.createServer(async (req, res) => {
      if (!req.url.startsWith('/callback')) return;
      const url    = new URL(req.url, `http://localhost:${port}`);
      const code   = url.searchParams.get('code');
      const retState = url.searchParams.get('state');

      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end('<html><body><h2>Login successful! You can close this tab.</h2></body></html>');
      server.close();

      if (retState !== state) {
        return reject(new Error('State mismatch — possible CSRF attack'));
      }

      spinner.text = 'Exchanging token with backend...';
      try {
        const { data } = await axios.post(`${BASE_URL}/auth/token`, {
          code, code_verifier: verifier, state,
        });

        saveCredentials({
          access_token:  data.access_token,
          refresh_token: data.refresh_token,
          username:      data.user?.username,
          role:          data.user?.role,
        });

        spinner.succeed(chalk.green(`Logged in as @${data.user?.username}`));
        resolve();
      } catch (e) {
        spinner.fail('Token exchange failed');
        reject(e);
      }
    });

    server.listen(port, () => {
      const params = new URLSearchParams({
        state,
        code_challenge: challenge,
        code_challenge_method: 'S256',
        cli_redirect: redirectUri,
      });
      const url = `${BASE_URL}/auth/github?${params}`;
      spinner.start('Opening browser for GitHub login...');
      open(url).catch(() => console.log(`Open this URL: ${url}`));
    });

    server.on('error', (e) => {
      if (e.code === 'EADDRINUSE') reject(new Error(`Port ${port} in use. Close other terminals and retry.`));
      else reject(e);
    });
  });
}

let spinner;

async function runLogin() {
  spinner = ora('Starting login flow...').start();
  const creds = loadCredentials();
  if (creds?.access_token) {
    spinner.info('Already logged in. Run insighta logout first to switch accounts.');
    return;
  }
  await login();
}

async function runLogout() {
  const creds = loadCredentials();
  if (!creds) { console.log(chalk.yellow('Not logged in.')); return; }
  try {
    await axios.post(`${BASE_URL}/auth/logout`, { refresh_token: creds.refresh_token });
  } catch {}
  clearCredentials();
  console.log(chalk.green('Logged out successfully.'));
}

async function runWhoami() {
  const creds = loadCredentials();
  if (!creds) { console.log(chalk.yellow('Not logged in.')); return; }
  console.log(chalk.cyan(`Logged in as @${creds.username} (${creds.role})`));
}

module.exports = { runLogin, runLogout, runWhoami };
