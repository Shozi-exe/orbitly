import type { Plugin } from 'vite'
import { loadEnv } from 'vite'
import { sendContactEmail } from './contact'

const env = loadEnv('', process.cwd(), 'GMAIL_')
process.env.GMAIL_USER = env.GMAIL_USER
process.env.GMAIL_APP_PASSWORD = env.GMAIL_APP_PASSWORD

export default function contactApiPlugin(): Plugin {
  return {
    name: 'contact-api',
    configureServer(server) {
      server.middlewares.use('/api/contact', async (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405
          res.end(JSON.stringify({ error: 'Method not allowed' }))
          return
        }

        let body = ''
        req.on('data', (chunk: Buffer) => {
          body += chunk.toString()
        })
        req.on('end', async () => {
          try {
            const payload = JSON.parse(body)
            const result = await sendContactEmail(payload)
            res.setHeader('Content-Type', 'application/json')
            if (result.ok) {
              res.statusCode = 200
              res.end(JSON.stringify({ success: true }))
            } else {
              res.statusCode = 400
              res.end(JSON.stringify({ success: false, error: result.error }))
            }
          } catch {
            res.statusCode = 400
            res.end(JSON.stringify({ success: false, error: 'Invalid request body' }))
          }
        })
      })
    },
  }
}
