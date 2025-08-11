import 'dotenv/config';
import { launchBrowser } from './lib/browser.js';
import { wait } from './lib/human.js';
import { isWithinActiveHours, waitUntilActive } from './lib/scheduler.js';
import { createGenericInboxStrategy } from './strategy/genericInboxSite.js';

const POLL_INTERVAL_MINUTES = parseInt(process.env.POLL_INTERVAL_MINUTES || '15', 10);
const ACTIVE_START = process.env.ACTIVE_START || '18:00';
const ACTIVE_END = process.env.ACTIVE_END || '09:00';

// Demo target config (NOT SpareRoom). Replace selectors for your target.
const strategy = createGenericInboxStrategy({
  baseUrl: 'https://example-inbox.test/login',
  loginUrl: 'https://example-inbox.test/login',
  inboxUrl: 'https://example-inbox.test/messages',
  usernameSelector: '#username',
  passwordSelector: '#password',
  submitSelector: 'button[type="submit"]',
  conversationRowSelector: '.thread-row',
  unreadBadgeSelector: '.thread-row.unread',
  openConversationAction: async (page, row) => {
    await row.click();
    await page.waitForNetworkIdle();
  },
  messageInputSelector: 'textarea[name="message"]',
  sendButtonSelector: 'button.send',
  markReadSelector: 'button.mark-read',
  messageVariants: [
    'Hi there — thanks for reaching out! Could you share a bit more about your move-in date and budget?',
    'Hello! Appreciate your message. Are you available for a quick chat later today?',
    'Thanks for getting in touch. What areas are you most interested in and what’s your timeline?',
    'Great to hear from you. Do you have any must-haves in mind (e.g., parking, furnished)?',
    'Thanks! I can share more details shortly — when would be a good time for you?'
  ],
  openDelaySecondsRange: [40, 120],
});

async function runLoop() {
  const { browser, page } = await launchBrowser();
  try {
    const username = process.env.DEMO_USERNAME;
    const password = process.env.DEMO_PASSWORD;
    if (!username || !password) {
      throw new Error('Missing DEMO_USERNAME or DEMO_PASSWORD in environment');
    }

    await strategy.login(page, { username, password });

    while (true) {
      // Only act during active hours
      if (!isWithinActiveHours(ACTIVE_START, ACTIVE_END)) {
        console.log(`[scheduler] Outside active window. Waiting to resume...`);
        await waitUntilActive(ACTIVE_START, ACTIVE_END);
      }

      await strategy.goToInbox(page);
      const unread = await strategy.findUnreadConversations(page);
      console.log(`[inbox] Found ${unread.length} unread thread(s)`);

      for (const row of unread) {
        try {
          await strategy.respondToConversation(page, row);
          console.log('[inbox] Responded and marked as read');
        } catch (err) {
          console.error('[inbox] Error responding to conversation:', err.message);
        }
      }

      const intervalMs = Math.max(1, POLL_INTERVAL_MINUTES) * 60_000;
      console.log(`[loop] Sleeping for ${Math.round(intervalMs / 1000)}s`);
      await wait(intervalMs);
    }
  } catch (err) {
    console.error('[main] Fatal error:', err.message);
  } finally {
    await page?.close().catch(() => {});
    await browser?.close().catch(() => {});
  }
}

runLoop();


