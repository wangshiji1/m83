/**
 * This is a API server
 */

import express, {
  type Request,
  type Response,
  type NextFunction,
} from 'express'
import cors from 'cors'
import path from 'path'
import dotenv from 'dotenv'
import { fileURLToPath } from 'url'
import { initDatabase } from './db/index.js'

import authRoutes from './routes/auth.js'
import movieRoutes from './routes/movies.js'
import hallRoutes from './routes/halls.js'
import sessionRoutes from './routes/sessions.js'
import orderRoutes from './routes/orders.js'
import ticketRoutes from './routes/tickets.js'
import statsRoutes from './routes/stats.js'
import memberRoutes from './routes/members.js'
import recommendationRoutes from './routes/recommendations.js'
import marketingRoutes from './routes/marketing.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

dotenv.config()

initDatabase()

const app: express.Application = express()

app.use(cors())
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

app.use('/api/auth', authRoutes)
app.use('/api/movies', movieRoutes)
app.use('/api/halls', hallRoutes)
app.use('/api/sessions', sessionRoutes)
app.use('/api/orders', orderRoutes)
app.use('/api/tickets', ticketRoutes)
app.use('/api/stats', statsRoutes)
app.use('/api/members', memberRoutes)
app.use('/api/recommendations', recommendationRoutes)
app.use('/api/marketing', marketingRoutes)

app.use(
  '/api/health',
  (req: Request, res: Response, next: NextFunction): void => {
    res.status(200).json({
      success: true,
      message: 'ok',
    })
  },
)

app.use((error: Error, req: Request, res: Response, next: NextFunction) => {
  console.error(error)
  res.status(500).json({
    success: false,
    error: 'Server internal error',
  })
})

app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: 'API not found',
  })
})

export default app
