## Inbox Auto-Responder (Puppeteer)

This repo demonstrates a configurable, human-like inbox auto-responder built with Puppeteer. It is intentionally generic and not tied to any specific platform. You can adapt selectors and URLs to your target inbox site.

### Features
- Human-like behavior: random open delays, variable typing speed, optional headful mode
- Active hours window (e.g. 18:00–09:00) with wait-until-active logic
- Randomized message variants to reduce pattern detection
- Session persistence via `user-data/` directory
- Config-driven strategy for login, inbox scanning, and replying
- Periodic polling (e.g., every 15 minutes)

### Important
This project is for demonstration. Ensure you comply with the target website's Terms of Service and applicable laws. Use responsibly.

### Quick Start
1. Install dependencies:
   ```bash
   npm install
   ```
2. Create an `.env` file based on the variables below:
   ```bash
   DEMO_USERNAME=your_user
   DEMO_PASSWORD=your_pass
   POLL_INTERVAL_MINUTES=15
   ACTIVE_START=18:00
   ACTIVE_END=09:00
   # HEADFUL=1
   # CHROME_PATH=C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe
   ```
3. Update `src/main.js` strategy config with the target site's URLs and selectors.
4. Run:
   ```bash
   npm run start
   # or visible mode
   npm run start:headful
   ```

### How It Works
- `src/lib/browser.js`: launches Puppeteer with a persistent user profile and basic anti-automation tweaks.
- `src/lib/human.js`: functions for random waits and human-like typing.
- `src/lib/scheduler.js`: active-hours window checks and wait-until-active.
- `src/strategy/genericInboxSite.js`: a configurable strategy that defines how to log in, find unread threads, and reply.
- `src/main.js`: orchestrates the loop: login → scan unread → respond → sleep.

### Adapting to a New Site
Replace the `strategy` config in `src/main.js`:
- `loginUrl`, `inboxUrl`
- input/button selectors (username, password, submit)
- conversation row + unread indicators
- message input + send button + mark-as-read (optional)
- `messageVariants`

You can also implement a custom strategy module if the site behavior differs significantly.

### Running on a VPS (e.g., Ubuntu on DigitalOcean)
```bash
sudo apt update && sudo apt install -y ca-certificates fonts-liberation gconf-service libasound2 libatk1.0-0 \
  libc6 libcairo2 libcups2 libdbus-1-3 libexpat1 libfontconfig1 libgbm1 libgcc1 libglib2.0-0 libgtk-3-0 \
  libnspr4 libnss3 libpango1.0-0 libstdc++6 libx11-6 libx11-xcb1 libxcb1 libxcomposite1 libxcursor1 \
  libxdamage1 libxext6 libxfixes3 libxi6 libxrandr2 libxrender1 libxss1 libxtst6 lsb-release xdg-utils wget

node -v || curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash - && sudo apt-get install -y nodejs

git clone <your_repo_url> && cd <your_repo_dir>
npm ci || npm install

echo "DEMO_USERNAME=..." >> .env
echo "DEMO_PASSWORD=..." >> .env
echo "POLL_INTERVAL_MINUTES=15" >> .env
echo "ACTIVE_START=18:00" >> .env
echo "ACTIVE_END=09:00" >> .env

npm run start
```

For continuous running, consider a process manager:
```bash
npm i -g pm2
pm2 start npm --name "inbox-bot" -- run start
pm2 save
pm2 startup
```

### Safety and Error Handling
- Uses generous timeouts and try/catch around key interactions.
- If the site layout changes, update selectors in the strategy config.
- Consider adding healthchecks and alerts if failures persist.

### License
MIT


