# Daymark — A year in three scenes

A fictional 2027 vision board built with ChatGPT and original OpenAI-generated artwork. Three illustrated themes stay fixed. Each has one editable goal, a future scene and three milestones. This prototype demonstrates a short arc within a year. Week numbers represent manual reviews, without calendar integration.

![Daymark vision board](cover.png)

## [Open the interactive demo](https://naz-io.github.io/daymark/)

Download and open [the standalone HTML](docs/index.html) in a browser. GitHub's file viewer displays source. The demo needs no server, account, network or API key. It uses a fixed alternative plan and the same progress logic as the live edition. Rebuild it with `node build.mjs` from this folder. Only the contents of docs are intended for static hosting.

## Engineering decisions

| Decision | Trade-off |
| --- | --- |
| Model generates a structured proposal, user approves it | Extra click prevents a draft from silently overwriting progress |
| Progression runs locally | Predictable reviews without model calls, no cross-device sync |
| A five-minute starter unlocks the full action | Preparation is recognized without counting the goal twice |
| Static demo is isolated from live generation | Anyone with the file can try the core interaction, custom feedback requires the server |

## Run locally

Use Node.js 22 or 24. From the extracted Daymark directory run:

    node server.mjs

Open http://127.0.0.1:8787 in a browser. Use the exact address. No package installation or key required. Stop with Ctrl+C. Progress lives in this browser's local storage. Use one tab. Reset demo clears local customizations.

## Optional live generation

For a private local test, set OPENAI_API_KEY in the server environment. In Bash you can enter it without adding its value to shell history:

    read -rsp "API key: " OPENAI_API_KEY
    export OPENAI_API_KEY
    node server.mjs

After stopping, run unset OPENAI_API_KEY. API usage can incur charges. Never put credentials in the front end, screenshots or ZIP. The app binds to loopback only. Do not expose this server publicly.

Reload, confirm OpenAI enabled, open Clay to table and try “Make this a beginner project. Replace the pitcher with a striped bowl and keep the first step free.” Only the theme, current scene and request are sent as user input. Keep them fictional. Confirm a bowl scene, three distinct steps with time estimates and five-minute starters. Discard first to check preservation. Generate again and apply to replace only that card and reset its progress. Art does not regenerate. Without a key the lighter preview is a fixed sample based on the original card.

## 60-second demo

1. Open the pottery card and show the connection between the future scene and the three milestones. Preview a lighter plan and apply.
2. Check only the hike. Review the week. The hike moves forward while the other two actions shrink to five-minute starters. Confirm week 2.
3. Check the pottery starter. Review again. The full pottery task returns because preparation alone does not finish a milestone. Close the preview, refresh to show saved state and reset for the next viewer.

## Engineering notes

The server requests strict JSON Schema through the OpenAI Responses API with gpt-4.1-mini and store set to false. The client and server validate the plan before adoption. Refusals, invalid plans and failures preserve the current board. Human review still matters for feasibility. A deterministic state transition handles progress without sending history to a model. There is no account, analytics, automatic scheduling or hosted API.

Run node --test test.mjs for the dependency-free suite. It mocks provider responses. Optional browser smoke test with the offline server running requires Python, Playwright and Chromium. Run python -m pip install playwright, python -m playwright install chromium, then python smoke.py. Live provider behavior needs a separate manual test with a working key.

