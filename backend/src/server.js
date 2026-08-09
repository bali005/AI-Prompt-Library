import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { promptsRouter } from './routes/prompts.js'
import './db.js'

const app = express()
const PORT = process.env.PORT || 4000

// Accept a comma-separated list so multiple Vercel domains (production +
// preview aliases) all work without having to chase one exact URL each time.
// If CORS_ORIGIN is unset, allow any *.vercel.app origin plus localhost dev.
const configuredOrigins = (process.env.CORS_ORIGIN || '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean)

const corsOptions = {
  origin(origin, callback) {
    if (!origin) return callback(null, true) // non-browser requests (curl, health checks)
    if (configuredOrigins.includes(origin)) return callback(null, true)
    if (/\.vercel\.app$/.test(new URL(origin).hostname)) return callback(null, true)
    if (origin === 'http://localhost:5173') return callback(null, true)
    callback(new Error(`Origin ${origin} not allowed by CORS`))
  },
}

app.use(cors(corsOptions))
app.use(express.json())

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }))
app.use('/api/prompts', promptsRouter)

app.use((err, _req, res, _next) => {
  console.error(err)
  res.status(500).json({ error: 'Internal server error' })
})

app.listen(PORT, () => {
  console.log(`AI Prompt Library API running at http://localhost:${PORT}`)
})