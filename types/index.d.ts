declare module 'claude-code' {
  interface PluginState {
    'email-signup': {
      status: Shaped<string>
      email: Shaped<string>
      answer: Shaped<string>
      captcha: Shaped<{ id: string; svg: string }>
    }
  }
}
