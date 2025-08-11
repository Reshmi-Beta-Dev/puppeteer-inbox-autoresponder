import { wait } from './human.js';

export function isWithinActiveHours(startTimeStr, endTimeStr, now = new Date()) {
  // Accepts 24h format HH:mm
  const [startH, startM] = startTimeStr.split(':').map((n) => parseInt(n, 10));
  const [endH, endM] = endTimeStr.split(':').map((n) => parseInt(n, 10));

  const start = new Date(now);
  start.setHours(startH, startM, 0, 0);
  const end = new Date(now);
  end.setHours(endH, endM, 0, 0);

  if (start <= end) {
    return now >= start && now <= end;
  }
  // Overnight window (e.g., 18:00 -> 09:00 next day)
  return now >= start || now <= end;
}

export async function waitUntilActive(startTimeStr, endTimeStr) {
  while (!isWithinActiveHours(startTimeStr, endTimeStr)) {
    const ms = 60_000; // check every minute
    await wait(ms);
  }
}


