import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import dotenv from 'dotenv'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 4000

app.use(helmet())

app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}))

app.use(express.json())

// 서버 상태 확인
app.get('/', (req, res) => {
  res.json({
    message: 'Study Manager API Server',
    status: 'running'
  })
})

// 서버 실행
app.listen(PORT, () => {
  console.log(`Study Manager 서버 실행: http://localhost:${PORT}`)
})