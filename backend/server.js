import mongoose from 'mongoose'
import app from './app.js'
import dotenv from 'dotenv'

dotenv.config()

const PORT = process.env.PORT || 5000
const MONGO_URI = process.env.MONGO_URI

mongoose.connect(MONGO_URI)
.then(()=>{
    console.log("MongoDB Connected")

    app.listen(PORT,()=>{
        console.log(`Server running on ${PORT}`)
    })
})
.catch((error)=>{
    console.error("MongoDB connection failed:",error)
})