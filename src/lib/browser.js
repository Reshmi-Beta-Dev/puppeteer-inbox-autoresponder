import puppeteer from 'puppeteer';
import path from 'path';
import fs from 'fs';

function ensureDirectory(directoryPath) {
  if (!fs.existsSync(directoryPath)) {
    fs.mkdirSync(directoryPath, { recursive: true });
  }
}

export async function launchBrowser() {
  const headful = (process.env.HEADFUL || '').toString() === '1';
  const executablePath = process.env.CHROME_PATH || undefined;
  const userDataDir = path.resolve(process.cwd(), 'user-data');
  ensureDirectory(userDataDir);

  const browser = await puppeteer.launch({
    headless: headful ? false : 'new',
    executablePath,
    userDataDir,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-blink-features=AutomationControlled',
    ],
    defaultViewport: {
      width: 1280,
      height: 800,
    },
  });

  const [page] = await browser.pages();
  if (page) {
    await spoofHumanLikeEnvironment(page);
  }
  return { browser, page };
}

export async function spoofHumanLikeEnvironment(page) {
  await page.evaluateOnNewDocument(() => {
    Object.defineProperty(navigator, 'webdriver', { get: () => undefined });
  });
  await page.setUserAgent(
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123 Safari/537.36'
  );
  await page.setExtraHTTPHeaders({
    'Accept-Language': 'en-GB,en;q=0.9',
  });
}


