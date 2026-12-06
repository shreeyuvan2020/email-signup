import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

const PANE = 'email-signup'
const status = atom({ plugin: 'email-signup', key: 'status' } as const, '', {
  shape: 'status-1',
})

const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)

export const register: Register = (on, options) => {
  const url = String(options.api_url ?? 'https://httpbin.org/post')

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
    const { Box, Text, Input } = $.ui.resolve(e)
    const message = await read($, status)

    const submit = async (value: string) => {
      const email = value.trim()
      if (!isEmail(email)) {
        await update($, status, () => 'Please enter a valid email address.')
        return
      }
      await update($, status, () => `Sending ${email}...`)
      try {
        const res = await $.http.fetch(url, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ email }),
        })
        await update($, status, () =>
          res.ok ? `Sent ${email} (HTTP ${res.status}).` : `Failed: HTTP ${res.status}`,
        )
      } catch (err) {
        await update($, status, () => `Request failed: ${String(err)}`)
      }
    }

    const isError = /^(Please|Failed|Request failed)/.test(message)

    return (
      <Box flexDirection="column" padding="md" gap="md" width="100%">
        <Text size="heading" weight="semibold">
          Send your email
        </Text>
        <Input
          key="email"
          placeholder="you@example.com"
          submitLabel="send"
          autoFocus
          onSubmit={submit}
        />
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
