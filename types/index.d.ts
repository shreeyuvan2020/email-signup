declare module 'claude-code' {
  interface PluginState {
    'email-signup': {
      status: Shaped<string>
      email: Shaped<string>
      token: Shaped<string>
    }
  }
}
