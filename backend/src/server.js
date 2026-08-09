import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { promptsRouter } from './routes/prompts.js'
import './db.js'

const app = express()
const PORT = process.env.PORT || 4000
const ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:5173'

app.use(cors({ origin: ORIGIN }))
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
