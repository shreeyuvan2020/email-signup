// Example API for the email-signup plugin: an image captcha, then the signup.
//   GET  /captcha -> { id, svg }   (the letters are drawn as paths, not <text>)
//   POST /signup  <- { email, captcha_id, captcha_answer }
// Each captcha is single-use and expires after 5 minutes. Add rate limiting
// in front of this before using it for real.
import { createServer } from 'node:http'
import { randomUUID } from 'node:crypto'
import svgCaptcha from 'svg-captcha'

const PORT = Number(process.env.PORT ?? 3000)
const TTL_MS = 5 * 60 * 1000
const challenges = new Map()

const send = (res, status, body) => {
  res.writeHead(status, { 'content-type': 'application/json' })
  res.end(JSON.stringify(body))
}

const sweep = () => {
  const now = Date.now()
  for (const [id, c] of challenges) if (c.expires < now) challenges.delete(id)
}

const readJson = req =>
  new Promise((resolve, reject) => {
    let raw = ''
    req.on('data', chunk => {
      raw += chunk
      if (raw.length > 10_000) req.destroy()
    })
    req.on('end', () => {
      try {
        resolve(JSON.parse(raw))
      } catch (err) {
        reject(err)
      }
    })
  })

createServer(async (req, res) => {
  sweep()

  if (req.method === 'GET' && req.url === '/captcha') {
    const { text, data } = svgCaptcha.create({
      size: 5,
      noise: 3,
      color: true,
      ignoreChars: '0oO1ilI',
      width: 200,
      height: 70,
    })
    const id = randomUUID()
    challenges.set(id, { answer: text.toLowerCase(), expires: Date.now() + TTL_MS })

    return send(res, 200, { id, svg: data })
  }

  if (req.method === 'POST' && req.url === '/signup') {
    let body
    try {
      body = await readJson(req)
    } catch {
      return send(res, 400, { error: 'bad json' })
    }
    // Single-use: the challenge is gone whether the answer is right or wrong.
    const challenge = challenges.get(String(body.captcha_id))
    challenges.delete(String(body.captcha_id))
    if (!challenge || challenge.answer !== String(body.captcha_answer ?? '').trim().toLowerCase()) {
      return send(res, 400, { error: 'captcha failed' })
    }
    console.log('signup:', body.email)

    return send(res, 200, { ok: true })
  }

  send(res, 404, { error: 'not found' })
}).listen(PORT, () => console.log(`listening on http://localhost:${PORT}`))
