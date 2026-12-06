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

## Captcha (Cloudflare Turnstile)

1. Create a Turnstile widget at dash.cloudflare.com (free). Put its **site key** in `captcha-page/index.html` in place of `YOUR_TURNSTILE_SITE_KEY`, and host that file (for example on Cloudflare Pages).
2. Set the plugin's `captcha_page_url` option to the hosted page's URL. Leave it empty to send without a captcha.
3. On your API, verify `captcha_token` with Cloudflare before accepting the email, using your **secret key** kept on the server: see `server-example/verify.mjs`. Without this step the captcha does not block anything.

In the pane: type your email, open the captcha page, solve it, paste the token it shows, press Send.
