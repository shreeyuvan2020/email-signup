import { expect, test } from 'claude-code/testing'

const PANE = {
  plugin: 'email-signup',
  component: 'Pane',
  requestId: 'email-signup',
  props: {
    title: 'Enter your email',
    isFocused: false,
    bodyColumns: 40,
    placement: 'dock',
    scroll: { offset: 0, bodyRows: 20 },
    view: {},
  },
} as const

test('the pane draws the captcha image on desktop', { options: { captcha_url: 'http://localhost:3000/captcha' } }, async ($, on) => {
  on('command.register', () => ({ value: { command: 'email' } }))
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('http.fetch', () => ({
    value: {
      status: 200,
      ok: true,
      headers: {},
      text: JSON.stringify({ id: 'abc', svg: '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="70"></svg>' }),
    },
  }))

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await $.command.run({ command: 'email' })

  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect(await ui.find({ type: 'Svg' })).toBeTruthy()
  expect(await ui.find({ type: 'Input', key: 'answer' })).toBeTruthy()
  await ui.unmount()
})
