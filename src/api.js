'use strict';

const axios  = require('axios');
const { BASE_URL, loadCredentials, saveCredentials } = require('./config');

async function refreshTokens(refreshToken) {
  const res = await axios.post(`${BASE_URL}/auth/refresh`, { refresh_token: refreshToken });
  return res.data;
}

async function getClient() {
  const creds = loadCredentials();
  if (!creds) throw new Error('Not logged in. Run: insighta login');

  const client = axios.create({
    baseURL: BASE_URL,
    headers: { 'X-API-Version': '1' },
  });

  client.interceptors.request.use((config) => {
    const c = loadCredentials();
    if (c?.access_token) config.headers['Authorization'] = `Bearer ${c.access_token}`;
    return config;
  });

  client.interceptors.response.use(
    (res) => res,
    async (err) => {
      if (err.response?.status === 401) {
        const c = loadCredentials();
        if (!c?.refresh_token) throw new Error('Session expired. Run: insighta login');
        try {
          const refreshed = await refreshTokens(c.refresh_token);
          saveCredentials({ ...c, access_token: refreshed.access_token, refresh_token: refreshed.refresh_token });
          err.config.headers['Authorization'] = `Bearer ${refreshed.access_token}`;
          return axios(err.config);
        } catch {
          throw new Error('Session expired. Run: insighta login');
        }
      }
      throw err;
    }
  );

  return client;
}

module.exports = { getClient, BASE_URL };
