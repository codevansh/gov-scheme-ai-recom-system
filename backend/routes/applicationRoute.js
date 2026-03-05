import express from 'express'

import { fetchUser } from '../middleware/fetchUser.js'
import { isAdmin } from '../middleware/admin.js'

import ApplicationScheme from '../models/application.js'
import User from '../models/User.js'
import Scheme from '../models/Scheme.js'

const applicationRouter = express.Router()

applicationRouter.post('/vtps/application', fetchUser, async (req, res) => {
    try {

        const user = await User.findOne(req.user.id)
        const scheme = await Scheme.findOne(req.body.schemeId)

        if (!scheme) {
            return res.json({
                success: false,
                message: "Scheme not found"
            })
        }

        const existing = await ApplicationScheme.findOne({
            user: req.user.id,
            scheme: req.body.schemeId
        })

        if (existing) {
            return res.json({
                success: false,
                message: "You have already applied for the scheme"
            })
        }

        const requiredDocs = scheme.documents_required
        const matchDocs = user.documents.filter(doc => requiredDocs.includes(doc.type))

        const application = await ApplicationScheme.create({
            user: req.user.id,
            scheme: req.body.schemeId,
            documents_used: matchDocs
        })

        return res.json({
            success: true,
            application
        })
    } catch (error) {
        res.json({
            success: false,
            message: error.message
        })
    }
})

applicationRouter.get('/vtps/my-applications', fetchUser, async (req, res) => {
    try {
        const applications = await ApplicationScheme.find({ user: req.user.id }).populate("scheme")

        res.json(applications)

    } catch (error) {
        return res.json({ message: error.message })
    }
})

applicationRouter.put('/vtps/application/:id', fetchUser, isAdmin, async (req, res) => {
    try {
        const updated = await ApplicationScheme.findByIdAndUpdate(
            req.params.id, { status: req.body.status }, { new: true }
        )

        res.json(updated)

    } catch (error) {
        res.json({ message: error.message })
    }
})

// Admin route to view all applications
applicationRouter.get('/vtps/all-applications', fetchUser, isAdmin, async (req, res) => {
    try {
        const apps = await ApplicationScheme
            .find()
            .populate("user", "name email state")
            .populate("scheme", "name state")

        res.json(apps)

    } catch (error) {
        res.json({ message: error.message })
    }
})

export default applicationRouter
