// Loads the repo-root .env if present; every value has a default so the app runs without one.
try {
  process.loadEnvFile(new URL('../../.env', import.meta.url));
} catch (err) {
  if ((err as NodeJS.ErrnoException).code !== 'ENOENT') throw err;
}

const num = (name: string, fallback: number): number => {
  const raw = process.env[name];
  const value = raw ? Number(raw) : fallback;
  if (!Number.isFinite(value)) throw new Error(`${name} must be a number, got "${raw}"`);
  return value;
};

const optionalNum = (name: string): number | undefined =>
  process.env[name] ? num(name, 0) : undefined;

export const config = {
  port: num('PORT', 3000),
  // 127.0.0.1 keeps the server private to this machine; a hosted deploy sets 0.0.0.0.
  host: process.env.HOST || '127.0.0.1',
  anthropicApiKey: process.env.ANTHROPIC_API_KEY || undefined,
  anthropicModel: process.env.ANTHROPIC_MODEL || 'claude-haiku-5-5',
  // Optional: server-side speech-to-text with real word timings. Without it the browser's own
  // speech recognition is used.
  deepgramApiKey: process.env.DEEPGRAM_API_KEY || undefined,
  // Deepgram tells the voices apart, so only the user's own pauses start a guess. 0 turns it off.
  deepgramDiarize: process.env.DEEPGRAM_DIARIZE !== '0',
  // Browser origins allowed to open the WebSocket (stops other web pages from reading it).
  allowedOrigins: [
    ...(process.env.ALLOWED_ORIGINS || 'http://localhost:5173,http://127.0.0.1:5173')
      .split(',')
      .map((o) => o.trim())
      .filter(Boolean),
    // Render sets this to the service's public https URL.
    ...(process.env.RENDER_EXTERNAL_URL ? [process.env.RENDER_EXTERNAL_URL] : []),
    // The page served from this port (WEB_DIST) talks to its own socket.
    ...(process.env.WEB_DIST
      ? [
          `http://127.0.0.1:${process.env.PORT || 3000}`,
          `http://localhost:${process.env.PORT || 3000}`,
        ]
      : []),
  ],
  // A built web folder to serve on the same port (index.html at /). Off by default: the dev
  // server runs the page.
  webDist: process.env.WEB_DIST || undefined,
  // When set, a WebSocket must open with ?token=<this>. The desktop app sets it, so another
  // program on the machine cannot reach the microphone socket.
  token: process.env.TOTT_TOKEN || undefined,
  // Write the log to this file (appended) instead of stdout.
  logFile: process.env.LOG_FILE || undefined,
  // Append a JSONL trace of each session here, to see why it did or did not help. It contains
  // what was said. Off by default.
  traceFile: process.env.TRACE_FILE || undefined,
  stuckPauseMs: num('STUCK_PAUSE_MS', 1500),
  gateMinConfidence: num('GATE_MIN_CONFIDENCE', 0.6),
  guessTimeoutMs: num('GUESS_TIMEOUT_MS', 2500),
  // Start guessing after this much silence, before the stall is confirmed. 0 turns it off.
  // Each unconfirmed pause costs one extra Claude call.
  speculateAfterMs: num('SPECULATE_AFTER_MS', 300),
  // Daily caps shared by every visitor, for a public link on the owner's keys. Unset = no cap.
  // Claude calls (guesses and brief glossaries): past it, the page shows the service as busy.
  dailyClaudeCalls: optionalNum('DAILY_CLAUDE_CALLS'),
  // Minutes of audio sent to Deepgram: past it, sessions switch to the browser's own speech.
  dailyDeepgramMinutes: optionalNum('DAILY_DEEPGRAM_MINUTES'),
  // Optional personal profile (see data/profiles/example.json). Off by default.
  profilePath: process.env.PROFILE_PATH || undefined,
  cooldownMs: 8000,
  acceptWindowMs: 10_000,
  moveOnWords: 6,
};
