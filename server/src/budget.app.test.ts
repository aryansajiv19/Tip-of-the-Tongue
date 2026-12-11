import type { AddressInfo } from 'node:net';
import { afterAll, beforeAll, expect, it } from 'vitest';
import WebSocket from 'ws';
import { buildApp } from './app.js';
import type { ServerEvent } from './events.js';
import type { Guesser } from './guess/types.js';
import { mockGuesser } from './guess/mock.js';

process.env.LOG_LEVEL = 'silent';

let calls = 0;
const guess: Guesser = (input) => {
  calls++;
  return mockGuesser(input);
};
let app: Awaited<ReturnType<typeof buildApp>>;
let base: string;

beforeAll(async () => {
  // One call for the whole server, however many visitors connect.
  app = await buildApp({ guess, dailyClaudeCalls: 1, session: { pauseMs: 100, cooldownMs: 0 } });
  await app.listen({ port: 0, host: '127.0.0.1' });
  base = `127.0.0.1:${(app.server.address() as AddressInfo).port}`;
});
afterAll(() => app.close());

const final = (text: string) => {
  const start = Date.now() - 2000;
  const words = text
    .split(' ')
    .map((t, i) => ({ text: t, startMs: start + i * 100, endMs: start + i * 100 + 80 }));
  return JSON.stringify({ type: 'transcript.final', words });
};

async function visitor() {
  const ws = new WebSocket(`ws://${base}/ws`);
  const events: ServerEvent[] = [];
  ws.on('message', (m) => events.push(JSON.parse(m.toString()) as ServerEvent));
  await new Promise((r) => ws.once('open', r));
  return { ws, events };
}

it('shares the daily Claude budget across visitors, then reports the service as busy', async () => {
  const first = await visitor();
  first.ws.send(final('I need to go to the place where you get medicine'));
  await expect.poll(() => first.events.map((e) => e.type)).toContain('guess.offered');
  first.ws.close();

  const second = await visitor();
  second.ws.send(final('I need to go to the place where you get medicine'));
  await expect.poll(() => second.events.map((e) => e.type)).toContain('guess.idle');
  await new Promise((r) => setTimeout(r, 600));
  second.ws.send(final('okay so now I need to go to the place where you get bread'));
  await expect
    .poll(() => second.events.find((e) => e.type === 'guesser.status'))
    .toEqual({ type: 'guesser.status', ok: false, reason: 'busy' });
  expect(second.events.map((e) => e.type)).not.toContain('guess.offered');
  expect(calls).toBe(1);
  second.ws.close();
});
