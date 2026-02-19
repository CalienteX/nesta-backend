import 'dotenv/config'
import express from 'express'
import cors from 'cors'

import estatesRouter from './routes/estates.js'
import residentsRouter from './routes/residents.js'
import visitorsRouter from './routes/visitors.js'

const app = express()
const PORT = process.env.PORT || 4000

// Middleware
const allowedOrigins = [
  process.env.FRONTEND_URL,
  /https:\/\/nesta-frontend.*\.vercel\.app$/,
]

app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true) // allow non-browser requests
    const allowed = allowedOrigins.some((o) =>
      typeof o === 'string' ? o === origin : o.test(origin)
    )
    if (allowed) return callback(null, true)
    callback(new Error(`CORS blocked: ${origin}`))
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}))
app.use(express.json())

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'nesta-backend', timestamp: new Date().toISOString() })
})

// Routes
app.use('/api/estates', estatesRouter)
app.use('/api/residents', residentsRouter)
app.use('/api/visitors', visitorsRouter)

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.path} not found` })
})

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack)
  res.status(500).json({ error: 'Something went wrong on the server' })
})

app.listen(PORT, () => {
  console.log(`✅ NESTA Backend running on port ${PORT}`)
})
