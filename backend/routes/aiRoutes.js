import express from 'express'

import { fetchUser } from '../middleware/fetchUser.js'
import { isAdmin } from '../middleware/admin.js'

import { recommendSchemes, checkEligibility, predictApplicationStatus, checkNewSchemes, fetchAIRecommendations } from '../utils/aiService.js'
import { sendRecommendationsEmail } from '../utils/emailService.js'
import User from '../models/User.js'
import Scheme from '../models/Scheme.js'
import ApplicationScheme from '../models/application.js'

const aiRouter = express.Router()

// 1. Get AI Scheme Recommendations
aiRouter.get('/vtps/ai/recommendations', fetchUser, async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password')
        const schemes = await Scheme.find()

        let recommendations = []
        try {
            recommendations = await recommendSchemes(user, schemes)
        } catch (aiError) {
            console.log('AI failed, using fallback:', aiError.message)
        }

        // Fallback: Top 3 recent schemes if AI empty
        if (!recommendations || recommendations.length === 0) {
            const fallback = schemes
                .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                .slice(0, 3)
                .map(scheme => ({
                    scheme_id: scheme._id,
                    schemeName: scheme.name,
                    reason: "Recently added popular scheme",
                    match_score: "85%"
                }))
            recommendations = fallback
        }

        // Enrich with scheme data
        const enrichedRecommendations = recommendations.map(rec => {
            const matchingScheme = schemes.find(s => s._id.toString() === rec.scheme_id || s._id.toString() === rec.schemeId)
            return {
                ...rec,
                schemeId: matchingScheme?._id || rec.scheme_id || rec.schemeId,
                schemeName: matchingScheme?.name || rec.schemeName
            }
        })

        res.json({
            success: true,
            recommendations: enrichedRecommendations
        })
    } catch (error) {
        // Ultimate fallback
        const schemes = await Scheme.find().sort({createdAt: -1}).limit(3)
        const fallback = schemes.map(s => ({
            scheme_id: s._id,
            schemeName: s.name,
            reason: "Fallback recommendation",
            match_score: "75%"
        }))
        res.json({
            success: true,
            recommendations: fallback,
            note: "Using fallback (AI temporarily unavailable)"
        })
    }
})

// 2. AI Eligibility Check for a specific scheme
aiRouter.get('/vtps/ai/eligibility/:schemeId', fetchUser, async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password')
        const scheme = await Scheme.findById(req.params.schemeId)

        if (!scheme) {
            return res.json({
                success: false,
                message: "Scheme not found"
            })
        }

        const eligibilityResult = await checkEligibility(user, scheme)

        res.json({
            success: true,
            eligibility: eligibilityResult
        })
    } catch (error) {
        res.json({
            success: false,
            message: error.message
        })
    }
})

// 3. AI Application Status Prediction
aiRouter.get('/vtps/ai/prediction/:applicationId', fetchUser, async (req, res) => {
    try {
        const application = await ApplicationScheme.findById(req.params.applicationId)

        if (!application) {
            return res.json({
                success: false,
                message: "Application not found"
            })
        }

        // Only allow user to see their own predictions
        if (application.user.toString() !== req.user.id) {
            return res.status(403).json({
                message: "Access denied"
            })
        }

        const user = await User.findById(application.user).select('-password')
        const scheme = await Scheme.findById(application.scheme)
        const prediction = await predictApplicationStatus(application, user, scheme)

        res.json({
            success: true,
            prediction
        })
    } catch (error) {
        res.json({
            success: false,
            message: error.message
        })
    }
})

// 4. Check for New Beneficial Schemes (Notification)
aiRouter.get('/vtps/ai/new-schemes', fetchUser, async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password')
        const existingSchemes = await Scheme.find()

        const newSchemes = await checkNewSchemes(user, existingSchemes)

        res.json({
            success: true,
            suggestions: newSchemes
        })
    } catch (error) {
        res.json({
            success: false,
            message: error.message
        })
    }
})

// 5. Send AI Recommendations via Email
aiRouter.post('/vtps/ai/send-recommendations-email', fetchUser, isAdmin, async (req, res) => {
    try {
        const users = await User.find()
        const schemes = await Scheme.find()
        for (const user of users) {
            const recommendations = await recommendSchemes(user, schemes)
            await sendRecommendationsEmail(user, recommendations)
        }

        res.json({
            success: true,
            message: "AI recommendations sent to all users"
        })

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        })
    }
})

// 6. Send AI Recommendations Email to Current User (non-admin)
aiRouter.post('/vtps/ai/send-my-recommendations-email', fetchUser, async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password')
        const schemes = await Scheme.find()

        const recommendations = await recommendSchemes(user, schemes)

        const emailResult = await sendRecommendationsEmail(user, recommendations)

        if (emailResult.success) {
            res.json({
                success: true,
                message: 'Recommendations email sent successfully!'
            })
        } else {
            res.json({
                success: false,
                message: emailResult.error || 'Email sending failed (check .env creds)'
            })
        }
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        })
    }
})

// 7. NLP Query Proxy - Forward natural language queries to Python NLP service
aiRouter.post('/vtps/ai/nlp-recommend', fetchUser, async (req, res) => {
  try {
    const { query } = req.body;
    if (!query || query.trim().length === 0) {
      return res.status(400).json({ success: false, message: 'Query is required' });
    }

    const aiResponse = await fetchAIRecommendations(query);
    
    if (!aiResponse) {
      return res.status(500).json({ success: false, message: 'NLP service unavailable' });
    }

    res.json({
      success: true,
      results: aiResponse.results || [],
      justification: aiResponse.justification || 'No explanation available'
    });
  } catch (error) {
    console.error('NLP Proxy Error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

export default aiRouter
