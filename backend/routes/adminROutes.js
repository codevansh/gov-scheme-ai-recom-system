import express from "express"
import User from "../models/User.js"
import Scheme from "../models/Scheme.js"
import { recommendSchemes } from "../utils/aiService.js"
import { sendRecommendationsEmail } from "../utils/emailService.js"

const adminRouter = express.Router()

adminRouter.post("/vtps/admin/send-recommendations/:userId", async (req, res) => {
    try {
        const user = await User.findById(req.params.userId)
        const schemes = await Scheme.find()
        const recommendations = await recommendSchemes(user, schemes)

        await sendRecommendationsEmail(user, recommendations)

        res.json({
            success: true,
            message: "Email sent to user"
        })
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        })
    }
})

export default adminRouter