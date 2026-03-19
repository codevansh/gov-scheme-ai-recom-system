import express from 'express'
import cors from 'cors'

import userRouter from './routes/userRoutes.js'
import schemeRouter from './routes/schemeRoutes.js'
import applicationRouter from './routes/applicationRoute.js'
import aiRouter from './routes/aiRoutes.js'
import adminRouter from './routes/adminROutes.js'

const app = express()

app.use(cors())
app.use(express.json())

app.use('/api', userRouter)
app.use('/api', schemeRouter)
app.use('/api', applicationRouter)
app.use('/api', aiRouter)
app.use('/api', adminRouter)

app.use("/uploads", express.static("uploads"))

export default app