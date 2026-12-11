<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/logo-dark.png">
    <img src="docs/assets/logo-light.png" alt="Tip of the Tongue" width="420">
  </picture>
</p>

<p align="center">
  <b>Real-time help when a word escapes you.</b><br>
  You stall mid-sentence, and about 1.5 s later the word you were reaching for appears in a small overlay. The rest of the time it stays quiet.
</p>

<p align="center">
  <a href="https://github.com/aryansajiv19/Tip-of-the-Tongue/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/aryansajiv19/Tip-of-the-Tongue/actions/workflows/ci.yml/badge.svg"></a>
  <img alt="TypeScript strict" src="https://img.shields.io/badge/TypeScript-strict-1b1b1f?style=flat-square">
  <img alt="Claude Haiku" src="https://img.shields.io/badge/LLM-Claude%20Haiku-1b1b1f?style=flat-square">
  <img alt="Deepgram Nova-3" src="https://img.shields.io/badge/speech-Deepgram%20Nova--3-1b1b1f?style=flat-square">
  <img alt="Held-out accuracy 94% (17 of 18)" src="https://img.shields.io/badge/held--out%20accuracy-94%25%20(17%2F18)-0369a1?style=flat-square">
  <img alt="Pop-up about 1.5 s after the last word" src="https://img.shields.io/badge/latency-~1.5%20s-0369a1?style=flat-square">
  <a href="LICENSE"><img alt="MIT licence" src="https://img.shields.io/badge/licence-MIT-1b1b1f?style=flat-square"></a>
</p>

<p align="center">
  <a href="https://github.com/aryansajiv19/Tip-of-the-Tongue/releases/latest"><b>Download for Mac</b></a> ·
  <a href="docs/assets/demo.mp4"><b>Watch the 70-second demo</b></a> ·
  <a href="#engineering-highlights">Engineering</a> ·
  <a href="#evidence">Evidence</a> ·
  <a href="#run-it">Run it</a> ·
  <a href="#limitations">Limitations</a>
</p>

<p align="center">
  <a href="docs/assets/demo.mp4"><img src="docs/assets/demo.gif" width="760" alt="Demo: the speaker stalls on 'the thing you fly in' and the overlay offers 'plane'; it stays quiet during fluent speech, can show how the sentence continues, shows '…' when it has no good guess, and covers help levels, skills, following your voice on a call, languages, privacy and text size"></a>
  <br>
  <sub>▶ <a href="docs/assets/demo.mp4">Play the demo with sound</a> (70 s)</sub>
</p>

---

Everyone loses a word now and then, and on a call the cost is visible: the pause stretches, someone jumps in, the point lands weaker. Tip of the Tongue is built for people whose work is talking (meetings, sales, support and recruiting calls, interviews), for people working in their second language, and for people who lose words more often than most, for example after a concussion, with a stammer, fatigue or brain fog, with aphasia, or later in life. It is a conversation aid, not a medical device.

## Engineering highlights

- **A guess before you've finished pausing.** The Claude call starts after 300 ms of silence, before the stall is confirmed, and streams. If you carry on talking, the call is aborted; if the stall is confirmed, the answer is usually ready, so the pop-up lands 1.4–1.7 s after your last word.
- **Silence is the default.** A gate shows a word only at confidence ≥ 0.6, never repeats one, never finishes a word you have started and never offers one you just took back ("the fork, no, the…"). In testing, 0–1 pop-ups across 165 fluent lines.
- **A stall detector that adapts to you.** It waits for a pause scaled to your own pace, and also reads fillers, cue phrases ("what's it called") in five languages and descriptions ("the place where you get medicine"). It stays quiet through stutters and blocks.
- **Only your voice counts on a call.** Deepgram's speaker labels, plus loudness at your microphone, pick out which voice is you, so other people's pauses don't trigger it. It picked the right voice 14 of 14 times in the multi-voice tests.
- **It keeps working when things fail.** If Deepgram drops, it retries, falls back to the browser's speech recognition, then probes and switches back. It also handles a refused key, rate limits, network loss, sleep and mic changes, with a cap on calls per minute.
- **Measured honestly.** Held-back conversations were never tuned on, results come with 95% Wilson intervals, and a live-audio harness plays scripted calls with several voices and café noise at a set level. CI runs lint, typecheck, unit tests and the build on Linux, macOS and Windows, plus Playwright end-to-end tests.
- **Private by design.** No audio is stored and transcripts stay in memory. Keys are encrypted in the macOS Keychain, the local socket checks the page's origin and a per-launch token, and info-level logs never contain words.

**Stack:** TypeScript · Node (Fastify, WebSocket) · React 19 + Vite · Electron · Claude Haiku · Deepgram Nova-3 · Vitest · Playwright

## How it works

```
mic ─▶ speech-to-text ─▶ stall detector ─▶ Claude guesser ─▶ gate ─▶ overlay
       (Deepgram or       (pause, fillers,    (context, profile,  (confidence,
        browser)           pace, stutter,      skills; streamed,   repeats,
                           whose voice)        abstains if unsure) cooldown)
```

The server holds one session per connection. It keeps the transcript in memory, decides when you are stuck, asks Claude for candidates, and offers them only when confident. Details: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

<table>
  <tr>
    <td align="center"><img src="docs/assets/state-listening.png" width="260" alt="Listening: the pill with a live level meter"><br><sub><b>Listening</b></sub></td>
    <td align="center"><img src="docs/assets/state-thinking.png" width="260" alt="Thinking: it noticed a pause"><br><sub><b>Thinking</b>: it noticed a pause</sub></td>
    <td align="center"><img src="docs/assets/state-suggestion.png" width="260" alt="Suggestion: the word and two alternatives"><br><sub><b>Suggestion</b>, with two alternatives</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/assets/state-accepted.png" width="260" alt="Accepted: the word you said is confirmed"><br><sub><b>Accepted</b>: you said it</sub></td>
    <td align="center"><img src="docs/assets/state-first-run.png" width="260" alt="First run: how should I help when you are stuck?"><br><sub><b>First run</b></sub></td>
    <td align="center"><img src="docs/assets/state-settings-short.png" width="260" alt="Settings: how it helps (first sound, whole word, only when I ask) and how quickly it offers words"><br><sub><b>Settings</b>: help level and speed</sub></td>
  </tr>
</table>

## Evidence

All numbers come from scripted conversations I wrote, not real users; LLM results vary between runs. 95% Wilson intervals in brackets.

| Test                                                                | Result                                                                                                                                                                                   |
| ------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 20 dev conversations, real Claude, three runs                       | 93–96% of stalls get the right word, 2–4 wrong of 71; 0–1 pop-ups in 165 fluent lines.                                                                                                   |
| 8 held-back conversations, never tuned on, one run                  | 94% (17/18) [74–99%], 1 wrong, 1/65 fluent pop-ups.                                                                                                                                      |
| Live audio, one sales call in six voices (real Deepgram and Claude) | 20/24 stalls, 1 wrong, 1/66 fluent pop-ups. With café noise 10 dB below: 14/24, 2 wrong.                                                                                                 |
| Live audio, 3–4 voices with others on a call, 66 stalls             | 85% correct strictly [74–92%], about 92% [83–97%] counting the right word that arrived as the next speaker began. Voice pick 14/14; 0/44 fluent pop-ups; 8/164 pop-ups on others' lines. |
| Mixing in Spanish (two runs)                                        | 4/4 and 3/4; the Spanish word is never offered.                                                                                                                                          |

The live tests use synthetic macOS voices reading scripts. Methods, the hard and holdout sets and all caveats: [docs/write-up.md](docs/write-up.md). Research on how people speak: [docs/RESEARCH.md](docs/RESEARCH.md).

## Features

- **Notices when you're stuck:** a pause, a filler, a cue phrase or a description. It follows your pace and only your voice.
- **Offers up to three words, fast.** Say one, click it, or press ⌘1/⌘2/⌘3. When nothing fits it shows a quiet "…".
- **Uses context:** meeting notes (PDF, Markdown or text), "About you", words you accepted before, and **Skills**: topic packs such as Medical visit or Job interview, or your own.
- **Fits how you want help:** the first sound only, the whole word, or only when you ask; from Calm to Eager; English, Spanish, French, German, Hindi or mixed.
- **Stays out of the way:** an always-on-top macOS overlay that never takes focus and shows in screen shares, plus a menu-bar icon and an app window (Home, Words, Skills, Keys).
- **Accessible:** large text, light or dark, keyboard and screen-reader friendly, reduced motion respected.

<p align="center">
  <img src="docs/assets/app-home-light.png" width="760" alt="The app window: a sidebar with Home, Words, Skills and Keys; a greeting; a dark card saying 'Lost for a word? Keep talking.' with Pause listening and Show the pop-up; this conversation's words with times and 'Used' tags; counts of words offered and used; and the shortcuts">
  <br>
  <sub>The app window: start or pause listening, see this conversation's words, set up skills and keys.</sub>
</p>

<details>
<summary><b>Every feature in detail</b></summary>

**Notices when you're stuck**

- A pause, a filler, a cue phrase ("what's it called") or a description ("the place where you get medicine"). The pause it waits for adapts to your pace.
- Stays quiet during stutters and blocks, never finishes a word you have started, and never offers a word you just rejected ("the fork, no, the…").
- Only your stalls count, even with several people on a call: Deepgram labels the voices and it follows yours as the loudest at your microphone. If it picks the wrong one, press **That's me** right after you speak.

**Offers the right word, fast**

- Guessing starts while you are still pausing; the pop-up usually appears 1.4–1.7 s after your last word, with up to three words.
- It prefers the specific word and keeps phrases whole ("phone cable", "car park").
- **Skills**: topic packs (Medical visit, Job interview, Software & tech, Money & finance, Everyday errands) or your own, up to 5 at once. The recogniser listens for the topic's words and the guesser is told the topic.
- Optional **Show how to continue** (off by default): a few muted words after the main word ("pharmacy to pick up my tablets"). Picking it still means the word alone.

**An app window when you want it**

- Open it from the menu bar or the Dock: Home (start or pause, this conversation's words with times, words offered and used, a setup checklist, shortcuts), Words, Skills and Keys. It follows light or dark mode.
- It never opens the microphone itself; the pop-up does the listening, and nothing it shows is stored.

**Stays out of the way**

- It can be dragged anywhere and remembers where you put it.
- Settings › Privacy lists everything kept on your device, with Forget everything.
- Recovers from network drops, sleep and mic changes, and warns about a muted mic.

<p align="center">
  <img src="docs/assets/app-home-dark.png" width="49%" alt="The app window's Home page in dark mode">
  <img src="docs/assets/app-skills.png" width="49%" alt="The app window's Skills page: topic packs to switch on and your own skills">
</p>

Shortcuts: ⌘\\ show or hide, ⌘↵ ask now, ⌘1/2/3 pick, Esc dismiss, ⌘⇧N new conversation (Ctrl on Windows and Linux). All settings are in the [user guide](docs/USER-GUIDE.md).

</details>

## Run it

### Download for Mac

Get the `.dmg` from the [latest release](https://github.com/aryansajiv19/Tip-of-the-Tongue/releases/latest) (Apple silicon or Intel), drag the app to Applications, and open it the first time with right-click › Open, because it is not signed yet. Paste your own Anthropic and Deepgram keys on the setup screen; they are stored encrypted in the macOS Keychain. No keys? Choose the clearly labelled demo mode.

### From source

You need Node 22 (`nvm use`). On Windows or Linux, use the web version in Chrome or Edge.

1. `npm install`
2. Copy `.env.example` to `.env` and add `ANTHROPIC_API_KEY` (word guessing with Claude Haiku) and `DEEPGRAM_API_KEY` (streaming speech-to-text with word timings and speaker labels; the desktop app needs it).
3. `npm run demo`, allow the microphone, press play, and pause mid-sentence: "I need to book the… the thing you fly in". The first launch downloads the Electron runtime once (about 30 s).

No keys? `npm run dev` runs the web version at http://localhost:5173 with a mock guesser and the browser's speech recognition. `npm run dist` builds the unsigned `.dmg` installers in `release/`. To host a public web link on your own keys, with daily spending caps, see [docs/HOSTING.md](docs/HOSTING.md).

<details>
<summary><b>Test it yourself: six checks, a few seconds each</b></summary>

With the app running and listening (press play):

1. **A stall.** Say "I need to book the… the thing you fly in" and stop. Within about 2 s a card offers **plane**. Say it or press ⌘1 and the card confirms it.
2. **Fluent speech.** Talk normally for 20 seconds without pausing on a word. Nothing should appear.
3. **No good guess.** Stall on something nobody could guess: "I spoke to… um… what's his name". It shows a quiet **…** or nothing, never a made-up name.
4. **Ask on demand.** Press ⌘↵ at any time to get a guess without waiting for a pause.
5. **A topic.** Turn on a skill in Settings › Skills (for example Medical visit) and stall on a word from that field. It should offer the field's term.
6. **Another voice.** Play a video or call with someone else talking. Their pauses should not trigger cards. If it ever follows the wrong voice, speak, then press **That's me**. This needs the Deepgram key.

Without keys the guesser is a simple mock that knows only a few phrases. Try "I have to go to the… where you get medicine" and it offers **pharmacy**; other stalls stay silent.

</details>

## Development

```bash
npm run lint && npm run typecheck && npm test && npm run build   # required before a PR
npm run e2e                                                      # Playwright UI tests
npm run eval -- --set hard --split dev --guesser claude          # word-guess evaluation
npm run scenarios -w eval -- --guesser claude --split dev       # whole-conversation replay
npm run bench                                                    # standard suite vs the last run (--live adds real speech)
```

| Folder    | What it holds                                                                    |
| --------- | -------------------------------------------------------------------------------- |
| `server/` | The pipeline: one session per connection (speech, stall detector, guesser, gate) |
| `web/`    | The overlay and the app window (React)                                           |
| `app/`    | The Electron shell: overlay window, tray, keys, packaging                        |
| `eval/`   | Offline evaluation, conversation replay, the live-audio harness                  |
| `e2e/`    | Playwright end-to-end tests                                                      |
| `data/`   | Evaluation sets, skill packs, an example profile                                 |
| `docs/`   | Architecture, write-up, research, user guide, status                             |

## Privacy and security

- No audio is stored. With Deepgram, audio is streamed for transcription only while you are listening.
- Transcripts live in memory for the session and go only to the speech-to-text and AI providers. Info-level logs never contain your words.
- The local server accepts WebSocket connections only from `ALLOWED_ORIGINS`; with `TOTT_TOKEN` set a socket must also carry the token (compared in constant time, never logged). Message sizes are capped.

## Limitations

- **Not yet tested with outside users**, including people with aphasia, and I make no clinical claim.
- Speech-to-text can mishear atypical speech; severe dysarthria is a weak spot for every recogniser.
- Similar voices can be merged into one by Deepgram's speaker labels. With browser speech there are no labels, so other people's pauses can trigger a guess.
- Background noise lowers how often it catches a stall (83% clean, 58% with café noise). Use a headset; on laptop speakers others' voices leak into the mic.
- Skills showed no measurable accuracy gain in my tests, though they made fewer wrong offers. Show how to continue costs a few points of accuracy, which is why it is off by default.
- Only the Spanish code-switching case is measured. macOS only for the desktop app, and it is not signed yet.

More in [docs/EDGE-CASES.md](docs/EDGE-CASES.md).

## Licence

MIT © Aryan Sajiv. See [LICENSE](LICENSE). How AI was used: [ai.md](ai.md).
