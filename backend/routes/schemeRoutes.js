import express from 'express'
import { schemeSchema } from '../schemas/schemeSchema.js'
import Scheme from '../models/Scheme.js'
import { isAdmin } from '../middleware/admin.js'
import { fetchUser } from '../middleware/fetchUser.js'

const schemeRouter = express.Router()

schemeRouter.post('/vtps/schemes', fetchUser, isAdmin, async (req, res) => {
    try {
        const validateData = schemeSchema.parse(req.body)
        const scheme = await Scheme.create(validateData)
        res.status(201).json(scheme)
    } catch (error) {
        return res.json({
            message: error.message
        })
    }
})

schemeRouter.get('/vtps/schemes', async (req, res) => {
    try {
        const schemes = await Scheme.find()
        res.json(schemes)
    } catch (err) {
        return res.json({ err: err.message })
    }
})

schemeRouter.get('/vtps/schemes/:id', async (req, res) => {
    try {
        const specificScheme = await Scheme.findById(req.params.id)
        res.json(specificScheme)
    } catch (error) {
        return res.json({ err: err.message })
    }
})

schemeRouter.put('/vtps/schemes/:id', fetchUser, isAdmin, async (req, res) => {
    try {
        const updateScheme = await Scheme.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        )
        res.json(updateScheme)
    } catch (error) {
        return res.json({ err: err.message })
    }
})

schemeRouter.delete('/vtps/schemes/:id', fetchUser, isAdmin, async (req, res) => {
    try {
        await Scheme.findByIdAndDelete(req.params.id)
        res.json({
            success: true,
            message: "Scheme Deleted Successfully",
        })
    } catch (error) {
        return res.json({ err: err.message })
    }
})

export default schemeRouter