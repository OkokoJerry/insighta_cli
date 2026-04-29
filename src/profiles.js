'use strict';

const ora    = require('ora');
const chalk  = require('chalk');
const Table  = require('cli-table3');
const fs     = require('fs');
const path   = require('path');
const { getClient } = require('./api');

function makeTable(cols) {
  return new Table({ head: cols.map(c => chalk.cyan(c)), style: { head: [] } });
}

function printProfiles(data) {
  const t = makeTable(['ID','Name','Gender','Age','Age Group','Country','Created']);
  data.forEach(p => t.push([
    p.id.slice(0,8)+'...', p.name, p.gender, p.age, p.age_group, `${p.country_id} (${p.country_name})`,
    p.created_at?.slice(0,10),
  ]));
  console.log(t.toString());
}

async function listProfiles(opts) {
  const spinner = ora('Fetching profiles...').start();
  try {
    const client = await getClient();
    const params = {};
    if (opts.gender)    params.gender    = opts.gender;
    if (opts.country)   params.country_id = opts.country;
    if (opts.ageGroup)  params.age_group  = opts.ageGroup;
    if (opts.minAge)    params.min_age    = opts.minAge;
    if (opts.maxAge)    params.max_age    = opts.maxAge;
    if (opts.sortBy)    params.sort_by    = opts.sortBy;
    if (opts.order)     params.order      = opts.order;
    if (opts.page)      params.page       = opts.page;
    if (opts.limit)     params.limit      = opts.limit;

    const { data } = await client.get('/api/profiles', { params });
    spinner.succeed(`Showing ${data.data.length} of ${data.total} profiles (page ${data.page}/${data.total_pages})`);
    printProfiles(data.data);
  } catch (e) {
    spinner.fail(e.response?.data?.message || e.message);
  }
}

async function getProfile(id) {
  const spinner = ora(`Fetching profile ${id}...`).start();
  try {
    const client = await getClient();
    const { data } = await client.get(`/api/profiles/${id}`);
    spinner.succeed('Profile found');
    const t = makeTable(['Field','Value']);
    Object.entries(data.data).forEach(([k, v]) => t.push([chalk.yellow(k), String(v)]));
    console.log(t.toString());
  } catch (e) {
    spinner.fail(e.response?.data?.message || e.message);
  }
}

async function searchProfiles(q, opts) {
  const spinner = ora(`Searching: "${q}"...`).start();
  try {
    const client = await getClient();
    const params = { q };
    if (opts.page)  params.page  = opts.page;
    if (opts.limit) params.limit = opts.limit;
    const { data } = await client.get('/api/profiles/search', { params });
    spinner.succeed(`Found ${data.total} profiles`);
    printProfiles(data.data);
  } catch (e) {
    spinner.fail(e.response?.data?.message || e.message);
  }
}

async function createProfile(opts) {
  const spinner = ora(`Creating profile for "${opts.name}"...`).start();
  try {
    const client = await getClient();
    const { data } = await client.post('/api/profiles', { name: opts.name });
    spinner.succeed(data.message || 'Profile created');
    const t = makeTable(['Field','Value']);
    Object.entries(data.data).forEach(([k, v]) => t.push([chalk.yellow(k), String(v)]));
    console.log(t.toString());
  } catch (e) {
    spinner.fail(e.response?.data?.message || e.message);
  }
}

async function exportProfiles(opts) {
  const spinner = ora('Exporting profiles...').start();
  try {
    const client = await getClient();
    const params = { format: opts.format || 'csv' };
    if (opts.gender)  params.gender     = opts.gender;
    if (opts.country) params.country_id = opts.country;
    const { data } = await client.get('/api/profiles/export', { params, responseType: 'text' });
    const filename = `profiles_${Date.now()}.csv`;
    fs.writeFileSync(path.join(process.cwd(), filename), data);
    spinner.succeed(`Exported to ${filename}`);
  } catch (e) {
    spinner.fail(e.response?.data?.message || e.message);
  }
}

module.exports = { listProfiles, getProfile, searchProfiles, createProfile, exportProfiles };
