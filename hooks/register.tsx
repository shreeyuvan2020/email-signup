import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

const PANE = 'email-signup'
const status = atom({ plugin: 'email-signup', key: 'status' } as const, '', {
  shape: 'status-1',
})
const email = atom({ plugin: 'email-signup', key: 'email' } as const, '', {
  shape: 'email-1',
})
const token = atom({ plugin: 'email-signup', key: 'token' } as const, '', {
  shape: 'token-1',
})

const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)

export const register: Register = (on, options) => {
  const url = String(options.api_url ?? 'https://httpbin.org/post')
  const captchaPage = String(options.captcha_page_url ?? '').trim()

  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'email',
      description: 'Enter your email and send it to the API',
    })

    return next(e)
  })

  on('command.run', { command: 'email' }, async $ => {
    await $.ui.open({ id: PANE, title: 'Enter your email', focus: true })

    return { text: 'Email pane opened.' }
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Text, Input, Button, Link } = $.ui.resolve(e)
    const message = await read($, status)
    const isError = /^(Please|Failed|Request failed)/.test(message)

    const submit = async () => {
      const address = (await read($, email)).trim()
      const captcha = (await read($, token)).trim()
      if (!isEmail(address)) {
        await update($, status, () => 'Please enter a valid email address.')
        return
      }
      if (captchaPage !== '' && captcha === '') {
        await update($, status, () => 'Please solve the captcha and paste the token.')
        return
      }
      await update($, status, () => `Sending ${address}...`)
      try {
        const res = await $.http.fetch(url, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(
            captchaPage === '' ? { email: address } : { email: address, captcha_token: captcha },
          ),
        })
        // A captcha token is single-use: clear it whatever the answer.
        await update($, token, () => '')
        await update($, status, () =>
          res.ok ? `Sent ${address} (HTTP ${res.status}).` : `Failed: HTTP ${res.status}`,
        )
      } catch (err) {
        await update($, status, () => `Request failed: ${String(err)}`)
      }
    }

    return (
      <Box flexDirection="column" padding="md" gap="md" width="100%">
        <Text size="heading" weight="semibold">
          Send your email
        </Text>
        <Input
          key="email"
          placeholder="you@example.com"
          autoFocus
          onInput={v => void update($, email, () => v)}
          onSubmit={v => {
            void update($, email, () => v).then(submit)
          }}
        />
        {captchaPage !== '' && (
          <Box flexDirection="column" gap="sm">
            <Text dimColor size="caption">
              1. Solve the captcha, then copy the token it shows:
            </Text>
            <Link href={captchaPage} label="Open captcha page" />
            <Text dimColor size="caption">
              2. Paste the token here:
            </Text>
            <Input
              key="token"
              placeholder="captcha token"
              onInput={v => void update($, token, () => v)}
              onSubmit={v => {
                void update($, token, () => v).then(submit)
              }}
            />
          </Box>
        )}
        <Button key="send" label="Send" onPress={() => void submit()} />
        {message !== '' && (
          <Text color={isError ? 'red' : 'green'} wrap="wrap">
            {message}
          </Text>
        )}
        <Text dimColor size="caption" wrap="truncate-middle">
          POST {url}
        </Text>
      </Box>
    )
  })
}
