import axios from "axios"
import dotenv from "dotenv"

dotenv.config()

// Base AI API call helper
const callAI = async (prompt, systemPrompt = "You are a helpful government scheme assistant.") => {
    try {

        if (!process.env.OPENROUTER_API_KEY) {
            console.error("Missing OPENROUTER_API_KEY")
            return "AI service unavailable"
        }
        const trimmedPrompt = prompt.slice(0, 1500) // Ensure prompt is within limits

        const response = await axios.post(
            "https://openrouter.ai/api/v1/chat/completions",
            {
                model: "openai/gpt-3.5-turbo",
                messages: [

                    { role: "system", content: systemPrompt },
                    { role: "user", content: trimmedPrompt }
                ]
            },
            {
                headers: {
                    Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
                    "Content-Type": "application/json",
                    "HTTP-Referer": "https://govschemes.local",
                    "X-Title": "Smart Scheme AI"
                }
            }
        )

        return response.data?.choices?.[0]?.message?.content || null

    } catch (error) {
        console.error("AI API ERROR", error.response?.status, error.response?.data || error.message)
        console.error("Request headers:", { hasKey: !!process.env.OPENROUTER_API_KEY })
        return "AI_ERROR"
    }
}

// 1. AI Scheme Recommendation - Recommend schemes based on user profile
export const recommendSchemes = async (user, schemes) => {
    const userProfile = `
        Name: ${user.name}
        Age: ${user.age}
        Gender: ${user.gender || 'N/A'}
        State: ${user.state}
        District: ${user.district || 'N/A'}
        Category: ${user.category}
        Rural/Urban: ${user.rural_urban || 'N/A'}
        Employment: ${user.employment_status || 'N/A'}
        Disability: ${user.disability_status || 'none'}
        BPL: ${user.bpl_status || 'no'}
        Education: ${user.education_level} (Year: ${user.current_year || 'N/A'} ${user.sem1_result ? `Sem1:${user.sem1_result}%` : ''}${user.sem2_result ? ` Sem2:${user.sem2_result}%` : ''})
        Income: ${user.income || 'N/A'}
        College: ${user.college_name}`

    const limitedSchemes = schemes.sort(() => 0.5 - Math.random()).slice(0, 15);
    const schemesList = limitedSchemes.map(s => `
        Scheme ID: ${s._id}
        Name: ${s.name}
        State: ${s.state}
        Benefits: ${s.benefits?.join(", ")}
        Criteria: ${JSON.stringify(s.criteria).slice(0, 200)}...
        `).join("\n\n")

    const prompt = `
        Based on the following user profile, recommend the TOP 3 most beneficial government schemes.
        Return ONLY the scheme IDs provided.

    USER PROFILE:
    ${userProfile}

    AVAILABLE SCHEMES:
    ${schemesList}

    Respond ONLY in JSON format:
    [{
        "scheme_id": "exact scheme ID",
        "reason": "why recommended",
        "match_score": "percentage"
    }]`

    console.log('AI Prompt length:', prompt.length, 'API key:', !!process.env.OPENROUTER_API_KEY ? 'SET' : 'MISSING');
    const result = await callAI(prompt, "You are a government scheme expert. Always respond with valid JSON.")

    if (!result || result === "AI_ERROR") {
        console.log("AI unavailable — returning empty recommendations")
        return []
    }

    try {
        // Try to parse JSON from the response
        // Improved JSON extraction
        let cleaned = result?.trim() || '';
        // Remove markdown code blocks
        cleaned = cleaned.replace(/```json\\n?|```/g, '').trim();

        try {
            const parsed = JSON.parse(cleaned);
            return Array.isArray(parsed) ? parsed.slice(0, 3) : [];
        } catch (parseErr) {
            // Fallback regex for array
            const arrayMatch = cleaned.match(/\[[\s\S]*\]/);
            if (arrayMatch) {
                try {
                    return JSON.parse(arrayMatch[0]).slice(0, 3);
                } catch { }
            }
            console.error("AI parse failed:", parseErr);
            return [];
        }

    } catch (e) {
        console.error("Failed to parse recommendations:", e)
        return []
    }
}

// 2. AI Eligibility Check - Smart eligibility checking beyond basic criteria
export const checkEligibility = async (user, scheme) => {
    const userProfile = `
        Age: ${user.age}
        Gender: ${user.gender || 'N/A'}
        State: ${user.state}
        Category: ${user.category}
        Rural/Urban: ${user.rural_urban || 'N/A'}
        Employment: ${user.employment_status || 'N/A'}
        Disability: ${user.disability_status || 'none'}
        BPL: ${user.bpl_status || 'no'}
        Education: ${user.education_level}
        Income: ${user.income || 'N/A'}
        Documents: ${user.documents?.map(d => d.type).join(", ") || "None"}
    `

    const schemeDetails = `
        Scheme: ${scheme.name}
        Benefits: ${scheme.benefits?.join(", ")}
        Required Documents: ${scheme.documents_required?.join(", ")}
        Criteria: ${JSON.stringify(scheme.criteria)}
    `

    const prompt = `
        Analyze if the user is eligible for this scheme and provide detailed feedback.
        
        USER PROFILE:
        ${userProfile}
        
        SCHEME DETAILS:
        ${schemeDetails}
        
        Respond in JSON format:
        {
            "eligible": true/false,
            "confidence": "percentage",
            "reasons": ["list of reasons for eligibility or ineligibility"],
            "missing_criteria": ["any missing requirements"],
            "recommendations": ["what user can do to improve eligibility"]
        }
    `

    const result = await callAI(prompt, "You are a government scheme eligibility expert. Provide detailed and accurate eligibility assessments.")

    try {
        const jsonMatch = result?.match(/\{.*\}/s)
        if (jsonMatch) {
            return JSON.parse(jsonMatch[0])
        }
        return { eligible: false, reasons: ["AI analysis failed"] }
    } catch (e) {
        return { eligible: false, reasons: ["AI analysis failed"] }
    }
}

// 3. AI Application Status Prediction - Predict approval likelihood
export const predictApplicationStatus = async (application, user, scheme) => {
    const applicationData = `
        Application ID: ${application._id}
        Status: ${application.status}
        Submitted: ${application.createdAt}
        Documents Used: ${application.documents_used?.map(d => d.type).join(", ")}
    `

    const userProfile = `
        Gender: ${user.gender || 'N/A'}
        Category: ${user.category}
        Income: ${user.income || 'N/A'}
        State: ${user.state}
        Rural/Urban: ${user.rural_urban || 'N/A'}
        Employment: ${user.employment_status || 'N/A'}
        Disability: ${user.disability_status || 'none'}
    `

    const schemeDetails = `
        Scheme: ${scheme.name}
        Criteria: ${JSON.stringify(scheme.criteria)}
    `

    const prompt = `
        Predict the likelihood of this application being approved based on the information below.
        
        APPLICATION:
        ${applicationData}
        
        USER PROFILE:
        ${userProfile}
        
        SCHEME:
        ${schemeDetails}
        
        Respond in JSON format:
        {
            "prediction": "approved/pending/rejected",
            "confidence": "percentage",
            "factors_positive": ["positive factors"],
            "factors_negative": ["negative factors or concerns"],
            "suggestions": ["what user can do to improve chances"]
        }
    `

    const result = await callAI(prompt, "You are a scholarship and government scheme application expert. Analyze applications and predict outcomes.")

    try {
        const jsonMatch = result?.match(/\{.*\}/s)
        if (jsonMatch) {
            return JSON.parse(jsonMatch[0])
        }
        return { prediction: "pending", confidence: "50%", factors_positive: [], factors_negative: [] }
    } catch (e) {
        return { prediction: "pending", confidence: "50%", factors_positive: [], factors_negative: [] }
    }
}

// 4. Check for New Beneficial Schemes - Notify users about new government schemes
export const checkNewSchemes = async (user, existingSchemes) => {
    const userProfile = `
        Age: ${user.age}
        Gender: ${user.gender || 'N/A'}
        State: ${user.state}
        Category: ${user.category}
        Rural/Urban: ${user.rural_urban || 'N/A'}
        Employment: ${user.employment_status || 'N/A'}
        Disability: ${user.disability_status || 'none'}
        BPL: ${user.bpl_status || 'no'}
        Education: ${user.education_level}
        Income: ${user.income || 'N/A'}
    `

    const existingSchemeNames = existingSchemes.map(s => s.name).join(", ")

    const prompt = `
        Based on the user's profile, suggest 3-5 government schemes that might be beneficial but are NOT in the existing list provided.
        
        USER PROFILE:
        ${userProfile}
        
        EXISTING SCHEMES IN DATABASE:
        ${existingSchemeNames}
        
        Respond in JSON format:
        [
            {
                "scheme_name": "name of scheme",
                "description": "what it offers",
                "eligibility": "who can apply",
                "benefits": "key benefits",
                "relevance_score": "percentage relevance to user"
            }
        ]
    `

    const result = await callAI(prompt, "You are a government scheme expert. Suggest relevant schemes that users might benefit from.")

    try {
        const jsonMatch = result?.match(/\[.*\]/s)
        if (jsonMatch) {
            return JSON.parse(jsonMatch[0])
        }
        return []
    } catch (e) {
        return []
    }
}

// backend/utils/aiService.js - Proxy to Python NLP service on port 5001
export const fetchAIRecommendations = async (query) => {
    try {
        const response = await fetch("http://localhost:5002/api/ai/recommend", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ query })
        });
        return await response.json();
    } catch (error) {
        console.error('Python NLP service error:', error);
        return {
            success: false,
            results: []
        }
    }
};
