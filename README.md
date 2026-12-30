# Daymark — A year in three scenes

[**Open the interactive board**](https://naz-io.github.io/daymark/) · [Download the standalone HTML](https://github.com/naz-io/daymark/raw/refs/heads/main/docs/index.html) · [Run locally](#run-locally)

What happens to a vision board after January? Daymark turns three illustrated moments from a fictional 2027 into weekly actions. Each scene has three milestones and a five-minute way to restart when a week gets away from you.

![Daymark showing a sunrise hike, a pottery project and a garden supper](cover.png)

## Try it in one minute

1. Check off the hike and leave the other two actions open.
2. Select **Review week**. The hike moves forward. The garden supper task shrinks from inviting six friends to writing a guest list.
3. Start week two, check off the guest list and review again. The invitation returns. Writing down names helped you restart, but nobody has been invited yet.

Use **Reset demo** to restore the fictional board. Week numbers advance when you confirm a review. Changes stay in the current browser.

## Where AI fits

The board and artwork were created with ChatGPT for the 2027 Vision Board Challenge. The public demo runs entirely in the browser. Its lighter plan is a prewritten example. The local Node.js edition also supports custom feedback through the OpenAI Responses API.

| Capability | GitHub Pages | Local server with API key |
| --- | --- | --- |
| Check off actions and adapt next week | Yes | Yes |
| Preview a replacement plan | Fixed sample | Generated from feedback |
| Send data to OpenAI at runtime | No | Theme, current scene and feedback |
| Change the illustrations | No | No |

## Engineering decisions

- **Keep progress predictable.** [The shared model](web/model.mjs) handles weekly transitions. A completed starter keeps the original milestone open. A second missed week after preparation keeps the main action in place.
- **Validate before applying.** [The server](server.mjs) requests a strict JSON schema. Both server and browser check the goal, scene, three distinct actions, time estimates and starters. The user reviews a draft before replacing a plan. Applying resets only that scene.
- **Limit exposure.** The API key stays on the loopback server. [The static build](build.mjs) embeds the artwork and scripts in one file and blocks network connections. Only the `docs/` folder is served on GitHub Pages.

## Run locally

Use Node.js 22 or 24. From the repository root run the following command.

    node server.mjs

Open http://127.0.0.1:8787 in a browser. Use the exact address. No package installation or key required. Stop with Ctrl+C. Progress lives in this browser's local storage. Use one tab. Reset demo clears local customizations.

## Optional live generation

For a private local test, set OPENAI_API_KEY in the server environment. In Bash you can enter it without adding its value to shell history:

    read -rsp "API key: " OPENAI_API_KEY
    export OPENAI_API_KEY
    node server.mjs

After stopping, run unset OPENAI_API_KEY. API usage can incur charges. Never put credentials in the front end, screenshots or ZIP. The app binds to loopback only. Do not expose this server publicly.

Reload, confirm OpenAI enabled, open Clay to table and try “Make this a beginner project. Replace the pitcher with a striped bowl and keep the first step free.” Only the theme, current scene and request are sent as user input. Keep them fictional. Confirm a bowl scene, three distinct steps with time estimates and five-minute starters. Discard first to check preservation. Generate again and apply to replace only that card and reset its progress. Art does not regenerate. Without a key the lighter preview is a fixed sample based on the original card.

## Verification

```sh
node --test test.mjs
```

[The test suite](test.mjs) covers persisted data, missed steps, completed goals, structured output, refusals, malformed responses, rate limits, timeouts and request validation. Provider calls are mocked. Live generation requires a separate test with a working key.

For an optional browser check, start the server without an API key, then run these commands in a second terminal with a Python virtual environment active.

```sh
python -m pip install playwright
python -m playwright install chromium
python smoke.py
```

## Update the public demo

After editing files under `web/`, run `node build.mjs`. Open `docs/index.html` locally, check the weekly review and commit the rebuilt file alongside the source changes. GitHub Pages serves `main` → `/docs`.
