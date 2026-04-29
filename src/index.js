#!/usr/bin/env node
'use strict';

const { Command } = require('commander');
const { runLogin, runLogout, runWhoami } = require('./auth');
const { listProfiles, getProfile, searchProfiles, createProfile, exportProfiles } = require('./profiles');

const program = new Command();

program
  .name('insighta')
  .description('Insighta Labs+ CLI — demographic intelligence')
  .version('1.0.0');

// ── Auth commands ─────────────────────────────────────────────────────────────
program.command('login').description('Login via GitHub OAuth').action(runLogin);
program.command('logout').description('Logout and clear credentials').action(runLogout);
program.command('whoami').description('Show current user').action(runWhoami);

// ── Profiles commands ─────────────────────────────────────────────────────────
const profiles = program.command('profiles').description('Manage profiles');

profiles
  .command('list')
  .description('List profiles with optional filters')
  .option('--gender <gender>', 'Filter by gender (male/female)')
  .option('--country <code>', 'Filter by country ISO code (e.g. NG)')
  .option('--age-group <group>', 'Filter by age group')
  .option('--min-age <n>', 'Minimum age')
  .option('--max-age <n>', 'Maximum age')
  .option('--sort-by <field>', 'Sort by: age, created_at, gender_probability')
  .option('--order <dir>', 'Order: asc or desc')
  .option('--page <n>', 'Page number', '1')
  .option('--limit <n>', 'Results per page (max 50)', '10')
  .action(listProfiles);

profiles
  .command('get <id>')
  .description('Get a profile by ID')
  .action(getProfile);

profiles
  .command('search <query>')
  .description('Natural language search')
  .option('--page <n>', 'Page number', '1')
  .option('--limit <n>', 'Results per page', '10')
  .action(searchProfiles);

profiles
  .command('create')
  .description('Create a new profile (admin only)')
  .requiredOption('--name <name>', 'Person name')
  .action(createProfile);

profiles
  .command('export')
  .description('Export profiles as CSV')
  .option('--format <fmt>', 'Export format (csv)', 'csv')
  .option('--gender <gender>', 'Filter by gender')
  .option('--country <code>', 'Filter by country ISO code')
  .action(exportProfiles);

program.parse(process.argv);
