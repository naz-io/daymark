# Daymark · 2027 — The year I begin again

[Open the vision board](https://naz-io.github.io/daymark/) · [Standalone HTML](docs/index.html)

Six imagined moments, painted with ChatGPT. A first app in someone else’s hands, tea for three, keys to a home, a run by the lake, a Persian poem set to music and a dinner that goes late.

![Six paintings from the Daymark journal](cover.png)

## Try the journal

1. Open **Keys to my own home**. Read the note, then use the arrows to move between paintings.
2. Select **See my first steps** to explore three concrete actions connected to a scene.
3. In **Weekly check-in**, mark one action complete. Preview next week. Completed actions advance while missed ones shrink to five-minute starters. Confirm to move forward.
4. Finish a starter and review again. The full milestone returns. A guest list is a start, but the invitation still needs to go out.

The public edition runs offline after download. It stores progress in this browser on this device. The journal uses its own storage key so the earlier three-scene demo stays separate. Weeks advance manually. The 18 steps measure actions, not whether someone has reached all six dreams.

## Local development

Use Node.js 22 or 24 from the repository root. There are no runtime dependencies.

~~~sh
node server.mjs
~~~

Open http://127.0.0.1:8787 using the numeric address. Stop with Ctrl+C.

## Engineering decisions

- [Shared state model](web/model.mjs) keeps progress deterministic. The weekly review previews a transition before saving it.
- [Server](server.mjs) stays on loopback. Optionally set OPENAI_API_KEY in the server environment before starting. Never check credentials into Git. API charges may apply.
- [Client](web/app.mjs) lets local users refine a plan through the OpenAI Responses API. Only the theme, scene and fictional feedback are sent as user input. Review the proposed plan before applying it. Replacing a plan resets only that theme’s progress. Journal notes stay intact.
- [Static build](build.mjs) inlines artwork, fonts, styling and interaction logic. It removes provider calls. GitHub Pages serves only the contents of docs.

## Verify and publish

~~~sh
node --test test.mjs
node build.mjs
~~~

Tests cover plan validation, weekly transitions, refusals, incomplete results, invalid JSON structures, rate limits, timeouts and request boundaries. Provider responses are mocked. Test real generation separately with a configured key.

For an optional desktop, tablet and mobile offline check, install Playwright in a Python virtual environment and run the smoke test.

~~~sh
python -m pip install playwright
python -m playwright install chromium
python smoke.py
~~~

Commit the rebuilt docs/index.html with source changes. Pages tracks main and the /docs directory.

## Credits

Original artwork generated with OpenAI. Caveat and Cormorant Garamond are bundled under the SIL Open Font License. See the two license files in the repository.
