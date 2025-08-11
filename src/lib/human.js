export function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function randomInt(minInclusive, maxInclusive) {
  const min = Math.ceil(minInclusive);
  const max = Math.floor(maxInclusive);
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export async function humanType(page, selector, text) {
  await page.focus(selector);
  for (const char of text) {
    const jitter = randomInt(30, 180);
    await page.keyboard.type(char, { delay: jitter });
  }
}

export function chooseRandom(array) {
  return array[Math.floor(Math.random() * array.length)];
}


