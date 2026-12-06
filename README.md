# email-signup

A Claude Code plugin that adds an `/email` command. It opens a pane with an email field; pressing Enter checks the address and POSTs `{"email": "..."}` as JSON to a configurable API URL, then shows the result in the pane.

## Install

At the prompt of a terminal session:

```
/plugin install email-signup --marketplace shreeyuvan2020/email-signup
```

From a shell:

```
claude plugin install email-signup --marketplace shreeyuvan2020/email-signup
```

In the desktop app, where `/plugin` does not run: click + next to the prompt box, then Plugins, Add marketplace with `shreeyuvan2020/email-signup`, then Add plugin.

## Setup

Set the `api_url` option (default `https://httpbin.org/post`, which just echoes the request) to your endpoint, then run `/email`.

## Captcha (server-generated image)

The pane can show an image captcha that your API generates and checks.

1. Your API serves `GET /captcha` returning `{ "id": "...", "svg": "<svg ...>" }`, and checks `captcha_id` + `captcha_answer` on the signup POST. `server-example/server.mjs` is a runnable example (`cd server-example && npm install && npm start`, listens on port 3000).
2. Set the plugin's `api_url` to the signup endpoint (`http://localhost:3000/signup` for the example) and `captcha_url` to the captcha endpoint (`http://localhost:3000/captcha`). Leave `captcha_url` empty to send without a captcha.

In the pane: type your email, read the letters in the image, type them, press Send. Each image works once; Refresh gets a new one. The image is drawn in the desktop app only.

The letters are drawn as paths, not text, so a bot can't read the answer from the markup. Image captchas are still weaker than a service like Turnstile; add rate limiting on your API.
