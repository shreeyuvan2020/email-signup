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
