// Node 18+ (Express-style). Reject the request unless Cloudflare accepts the token.
// Keep TURNSTILE_SECRET_KEY on the server only; never put it in the plugin or the page.
export async function verifyCaptcha(token, remoteIp) {
  const body = new URLSearchParams({
    secret: process.env.TURNSTILE_SECRET_KEY,
    response: token,
  })
  if (remoteIp) body.set('remoteip', remoteIp)

  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body,
  })
  const data = await res.json()

  return data.success === true
}

// app.post('/signup', express.json(), async (req, res) => {
//   const { email, captcha_token } = req.body
//   if (!captcha_token || !(await verifyCaptcha(captcha_token, req.ip))) {
//     return res.status(400).json({ error: 'captcha failed' })
//   }
//   // ...save email...
//   res.json({ ok: true })
// })
