# Insighta CLI

Globally installable CLI for the Insighta Labs+ platform.

## Installation

```bash
npm install -g insighta
```

Or from source:
```bash
git clone https://github.com/Gospelmairo/insighta-cli.git
cd insighta-cli
npm install
npm link
```

## Commands

### Auth
```bash
insighta login       # GitHub OAuth login (opens browser)
insighta logout      # Clear credentials
insighta whoami      # Show current user
```

### Profiles
```bash
insighta profiles list
insighta profiles list --gender male
insighta profiles list --country NG --age-group adult
insighta profiles list --min-age 25 --max-age 40
insighta profiles list --sort-by age --order desc --page 2 --limit 20

insighta profiles get <id>

insighta profiles search "young males from nigeria"

insighta profiles create --name "Harriet Tubman"   # admin only

insighta profiles export --format csv
insighta profiles export --format csv --gender male --country NG
```

## Credentials
Stored at `~/.insighta/credentials.json`. Tokens auto-refresh on expiry.
