import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

const PANE = 'email-signup'
const status = atom({ plugin: 'email-signup', key: 'status' } as const, '', {
  shape: 'status-1',
})
const email = atom({ plugin: 'email-signup', key: 'email' } as const, '', {
  shape: 'email-1',
})
const answer = atom({ plugin: 'email-signup', key: 'answer' } as const, '', {
  shape: 'answer-1',
})
const captcha = atom(
  { plugin: 'email-signup', key: 'captcha' } as const,
  { id: '', svg: '' },
  { shape: 'captcha-1' },
)

const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)

// Asks the API for a fresh challenge; a challenge works once, so this runs on
// open, on Refresh and after every send.
async function loadCaptcha($: EngineInterface, captchaUrl: string) {
  if (captchaUrl === '') return
  try {
    const res = await $.http.fetch(captchaUrl)
    const body = JSON.parse(res.text)
    if (!res.ok || typeof body.id !== 'string' || typeof body.svg !== 'string') {
      throw new Error(`HTTP ${res.status}`)
    }
    await update($, captcha, () => ({ id: body.id, svg: body.svg }))
  } catch (err) {
    await update($, captcha, () => ({ id: '', svg: '' }))
    await update($, status, () => `Failed: could not load captcha (${String(err)})`)
  }
}

export const register: Register = (on, options) => {
  const url = String(options.api_url ?? 'https://httpbin.org/post')
  const captchaUrl = String(options.captcha_url ?? '').trim()

  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'email',
      description: 'Enter your email and send it to the API',
    })

    return next(e)
  })

  on('command.run', { command: 'email' }, async $ => {
    await update($, answer, () => '')
    await update($, status, () => '')
    await loadCaptcha($, captchaUrl)
    await $.ui.open({ id: PANE, title: 'Enter your email', focus: true })

    return { text: 'Email pane opened.' }
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const els = $.ui.resolve(e)
    const { Box, Text, Input, Button } = els
    const Svg = 'Svg' in els ? els.Svg : undefined
    const message = await read($, status)
    const challenge = await read($, captcha)
    const isError = /^(Please|Failed|Request failed)/.test(message)

    const submit = async () => {
      const address = (await read($, email)).trim()
      const typed = (await read($, answer)).trim()
      const current = await read($, captcha)
      if (!isEmail(address)) {
        await update($, status, () => 'Please enter a valid email address.')
        return
      }
      if (captchaUrl !== '' && typed === '') {
        await update($, status, () => 'Please type the letters from the image.')
        return
      }
      await update($, status, () => `Sending ${address}...`)
      try {
        const res = await $.http.fetch(url, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(
            captchaUrl === ''
              ? { email: address }
              : { email: address, captcha_id: current.id, captcha_answer: typed },
          ),
        })
        await update($, answer, () => '')
        await update($, status, () =>
          res.ok ? `Sent ${address} (HTTP ${res.status}).` : `Failed: HTTP ${res.status}`,
        )
      } catch (err) {
        await update($, status, () => `Request failed: ${String(err)}`)
      }
      await loadCaptcha($, captchaUrl)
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
        {captchaUrl !== '' && (
          <Box flexDirection="column" gap="sm">
            {Svg !== undefined && challenge.svg !== '' ? (
              <Svg source={challenge.svg} alt="Captcha: type the letters shown" width={200} height={70} />
            ) : (
              <Text dimColor wrap="wrap">
                {Svg === undefined
                  ? 'The captcha image needs the desktop app.'
                  : 'Captcha not loaded. Press Refresh.'}
              </Text>
            )}
            <Input
              key="answer"
              placeholder="type the letters you see"
              onInput={v => void update($, answer, () => v)}
              onSubmit={v => {
                void update($, answer, () => v).then(submit)
              }}
            />
            <Button
              key="refresh"
              label="Refresh image"
              onPress={() => void loadCaptcha($, captchaUrl)}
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
