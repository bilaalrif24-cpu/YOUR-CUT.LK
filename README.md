# YOUR CUT
Requires Node 18+. No npm install needed.

1. Copy `.env.example` to `.env` and add the API key(s) you own (OpenAI, Anthropic, Moonshot).
2. Run `node server.js` and open http://127.0.0.1:8787
3. Click **AI Connections** -> **Connect Account**. Connected is shown only after a live call to the provider succeeds.

Security: API keys exist only in the server process/.env. The browser stores just the chosen provider name. The server binds to 127.0.0.1 and blocks cross-origin API calls.
It has no user login: if you deploy it on a public host, put authentication in front of it or anyone could spend your API credits.
Account login (chatgpt.com / claude.ai / kimi.com) is not API access; these providers' API access uses API keys.
Opening your-cut.html directly (without the server) still edits video, but AI features report "backend unreachable".
