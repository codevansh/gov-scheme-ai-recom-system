import express from 'express'

import { fetchUser } from '../middleware/fetchUser.js'
import { isAdmin } from '../middleware/admin.js'

import ApplicationScheme from '../models/application.js'
import User from '../models/User.js'
import Scheme from '../models/Scheme.js'

const applicationRouter = express.Router()

const normalize = (doc) => {
    if (!doc) return ""

    const clean = doc.toLowerCase().replace(/[\s\-_]+/g, "")

    if (clean.includes("aadhaar") || clean.includes("adhaar") || clean.includes("aadhar")) {
        return "aadhaar"
    }

    if (clean.includes("income")) {
        return "income_certificate"
    }

    if (clean.includes("caste")) {
        return "caste_certificate"
    }

    if (clean.includes("domicile")) {
        return "domicile_certificate"
    }

    if (clean.includes("disability")) {
        return "disability_certificate"
    }

    if (clean.includes("10th")) {
        return "10th_marksheet"
    }

    if (clean.includes("12th")) {
        return "12th_marksheet"
    }

    return clean
}

applicationRouter.post('/vtps/application', fetchUser, async (req, res) => {
    try {

        const { schemeId } = req.body

        const user = await User.findById(req.user.id)
        const scheme = await Scheme.findById(schemeId)

        if (!scheme || !user) {
            return res.json({
                success: false,
                message: "User or Scheme not found"
            })
        }

        const existing = await ApplicationScheme.findOne({
            user: req.user.id,
            scheme: schemeId
        })

        if (existing) {
            return res.json({
                success: false,
                message: "Already applied"
            })
        }

        const requiredDocs = scheme.documents_required || []

        const matchDocs = user.documents.filter(doc =>
            requiredDocs.some(req =>
                normalize(req) === normalize(doc.type)
            )
        )

        const application = await ApplicationScheme.create({
            user: req.user.id,
            scheme: schemeId,
            documents_used: matchDocs
        })

        res.json({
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

        const applications = await ApplicationScheme
            .find({ user: req.user.id })
            .populate("scheme", "name benefits state documents_required")

        res.json({
            success: true,
            applications
        })

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        })
    }
})

applicationRouter.put('/vtps/application/:id', fetchUser, isAdmin, async (req, res) => {
    try {

        const allowedStatus = ["Pending", "Under Review", "Approved", "Rejected"]

        if (!allowedStatus.includes(req.body.status)) {
            return res.status(400).json({
                message: "Invalid Status"
            })
        }

        const updated = await ApplicationScheme.findByIdAndUpdate(
            req.params.id,
            { status: req.body.status },
            { new: true }
        )

        res.json(updated)

    } catch (error) {
        res.status(500).json({ message: error.message })
    }
})

// DELETE application endpoint
applicationRouter.delete('/vtps/application/:id', fetchUser, async (req, res) => {
    try {
        const application = await ApplicationScheme.findById(req.params.id).populate('user');
        if (!application) {
            return res.status(404).json({ success: false, message: 'Application not found' });
        }
        if (application.user._id.toString() !== req.user.id) {
            return res.status(403).json({ success: false, message: 'Not authorized' });
        }
        await ApplicationScheme.findByIdAndDelete(req.params.id);
        res.json({ success: true, message: 'Application deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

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
