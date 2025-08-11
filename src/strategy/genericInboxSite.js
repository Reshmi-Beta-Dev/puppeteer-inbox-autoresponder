// This is a configurable strategy for a generic inbox-style website.
// Replace selectors and URLs in the config passed from main.js for your target site.

import { chooseRandom, humanType, randomInt, wait } from '../lib/human.js';

export function createGenericInboxStrategy(config) {
  const {
    baseUrl,
    loginUrl,
    inboxUrl,
    usernameSelector,
    passwordSelector,
    submitSelector,
    conversationRowSelector,
    unreadBadgeSelector,
    openConversationAction, // async (page, rowHandle) => void
    messageInputSelector,
    sendButtonSelector,
    markReadSelector,
    messageVariants,
    openDelaySecondsRange = [40, 120],
  } = config;

  async function login(page, { username, password }) {
    await page.goto(loginUrl || baseUrl, { waitUntil: 'networkidle2' });
    await page.waitForSelector(usernameSelector, { timeout: 15_000 });
    await page.type(usernameSelector, username, { delay: 50 });
    await page.type(passwordSelector, password, { delay: 50 });
    await page.click(submitSelector);
    await page.waitForNavigation({ waitUntil: 'networkidle2' });
  }

  async function goToInbox(page) {
    await page.goto(inboxUrl, { waitUntil: 'networkidle2' });
    await page.waitForSelector(conversationRowSelector, { timeout: 20_000 });
  }

  async function findUnreadConversations(page) {
    return await page.$$(
      `${conversationRowSelector} ${unreadBadgeSelector ? unreadBadgeSelector : ''}`.trim()
    );
  }

  async function respondToConversation(page, rowHandle) {
    // Open conversation
    if (openConversationAction) {
      await openConversationAction(page, rowHandle);
    } else {
      await rowHandle.click();
    }
    await page.waitForSelector(messageInputSelector, { timeout: 20_000 });

    // Random open delay to feel human
    const delay = randomInt(openDelaySecondsRange[0], openDelaySecondsRange[1]);
    await wait(delay * 1000);

    // Choose a variant and type it like a human
    const message = chooseRandom(messageVariants);
    await humanType(page, messageInputSelector, message);

    // Brief hesitation before send
    await wait(randomInt(300, 1500));
    await page.click(sendButtonSelector);

    // Optional: mark as read
    if (markReadSelector) {
      try {
        await page.click(markReadSelector);
      } catch (_) {
        // ignore if not present
      }
    }
  }

  return {
    login,
    goToInbox,
    findUnreadConversations,
    respondToConversation,
  };
}


