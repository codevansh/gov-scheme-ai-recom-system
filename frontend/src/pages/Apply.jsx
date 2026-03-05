import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'

const Apply = () => {
    const { id } = useParams()
    const nav = useNavigate()

    const [user, setUser] = useState(null)
    const [missingDocs, setMissingDocs] = useState([])
    const [uploadedDocs, setUploadedDocs] = useState([])
    const [eligibilityErrors, setEligibilityErrors] = useState([])
    const [scheme, setScheme] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        const fetchScheme = async () => {
            const res = await fetch(`http://localhost:5000/api/vtps/schemes/${id}`)
            const data = await res.json()
            setScheme(data)
            setLoading(false)
        }

        fetchScheme()
    }, [id])

    useEffect(() => {
        const fetchUser = async () => {
            const token = localStorage.getItem("auth-token")
            const userId = localStorage.getItem("userId")

            const res = await fetch(`http://localhost:5000/api/vtps/users/${userId}`, {
                headers: {
                    "auth-token": token
                }
            })

            const data = await res.json()
            setUser(data)
        }

        fetchUser()

    }, [])

    useEffect(() => {
        if (user && scheme) {
            checkMissingDocs()
            checkEligibility()
        }
    }, [user, scheme])

    const checkMissingDocs = async () => {
        if (!user || !scheme) {
            return
        }

        const uploaded = user.documents.map(doc => doc.type)
        const required = scheme.documents_required || []

        // Set uploaded documents (only ones required by this scheme)
        const uploadedForScheme = required.filter(doc => uploaded.includes(doc))
        setUploadedDocs(uploadedForScheme)

        // Set missing documents
        const missing = required.filter(doc => !uploaded.includes(doc))
        setMissingDocs(missing)
    }

    const checkEligibility = () => {
        if (!user || !scheme) return

        const errors = []
        const criteria = scheme.criteria || {}

        // Check state eligibility
        if (criteria.state && criteria.state !== 'ALL' && criteria.state !== user.state) {
            errors.push(`This scheme is only available in ${criteria.state}. Your state: ${user.state}`)
        }

        // Check age eligibility
        if (criteria.min_age !== undefined && user.age < criteria.min_age) {
            errors.push(`Minimum age required: ${criteria.min_age}. Your age: ${user.age}`)
        }

        if (criteria.max_age !== undefined && user.age > criteria.max_age) {
            errors.push(`Maximum age allowed: ${criteria.max_age}. Your age: ${user.age}`)
        }

        // Check category eligibility
        if (criteria.category && criteria.category.length > 0 && !criteria.category.includes(user.category)) {
            errors.push(`This scheme is for categories: ${criteria.category.join(", ")}. Your category: ${user.category}`)
        }

        // Check education eligibility
        if (criteria.education_level && criteria.education_level.length > 0) {
            const userEdu = user.education_level?.toUpperCase()
            const isEligible = criteria.education_level.some(edu => edu.toUpperCase() === userEdu)
            if (!isEligible) {
                errors.push(`Required education: ${criteria.education_level.join(", ")}. Your education: ${user.education_level}`)
            }
        }

        setEligibilityErrors(errors)
    }

    const handleSubmit = async () => {
        setError('')
        
        // Final check before submitting
        if (eligibilityErrors.length > 0) {
            setError(eligibilityErrors[0])
            return
        }

        if (missingDocs.length > 0) {
            setError(`Missing required documents: ${missingDocs.join(", ")}`)
            return
        }

        const token = localStorage.getItem("auth-token")

        const res = await fetch("http://localhost:5000/api/vtps/application", {
            method: "POST",
            headers: {
                "content-Type": "application/json",
                "auth-token": token
            },
            body: JSON.stringify({
                schemeId: id
            })
        })

        const data = await res.json()

        if (data.success) {
            alert("Application submitted Successfully")
            nav("/")
        } else {
            setError(data.message || "Something went wrong")
        }
    }

    const isEligible = eligibilityErrors.length === 0
    const canApply = isEligible && missingDocs.length === 0

    if (loading) return <p className='p-6'>Loading...</p>

    return (
        <div className='min-h-screen bg-gray-50 p-6'>
            <div className='max-w-3xl mx-auto bg-white shadow rounded-xl p-6'>
                <h2 className='text-xl font-semibold text-gray-800'>
                    Apply for {scheme.name}
                </h2>

                <br />
                <p>{scheme.description}</p>
                <br />

                <p>Benefits</p>
                <ul className='list-disc ml-5'>
                    {scheme.benefits?.map((b, index) => (
                        <li key={index}>{b}</li>
                    ))}
                </ul>

                <h3 className='font-semibold mt-4'>Eligibility Criteria</h3>
                <ul className='list-disc ml-5'>
                    {scheme.criteria?.min_age && (
                        <li>Minimum Age: {scheme.criteria.min_age}</li>
                    )}
                    {scheme.criteria?.max_age && (
                        <li>Maximum Age: {scheme.criteria.max_age}</li>
                    )}
                    {scheme.criteria?.category?.length > 0 && (
                        <li>Category: {scheme.criteria.category.join(" , ")}</li>
                    )}
                    {scheme.criteria?.education_level?.length > 0 && (
                        <li>Educational Level: {scheme.criteria.education_level.join(" , ")}</li>
                    )}
                    {scheme.criteria?.state && (
                        <li>State: {scheme.criteria.state === 'ALL' ? 'All States' : scheme.criteria.state}</li>
                    )}
                </ul>

                {/* Eligibility Status */}
                {eligibilityErrors.length > 0 && (
                    <div className='mt-4 p-4 bg-red-50 border border-red-200 rounded-lg'>
                        <h4 className='font-semibold text-red-700'>⚠️ Not Eligible</h4>
                        <ul className='list-disc ml-5 mt-2 text-red-600 text-sm'>
                            {eligibilityErrors.map((err, index) => (
                                <li key={index}>{err}</li>
                            ))}
                        </ul>
                    </div>
                )}

                {eligibilityErrors.length === 0 && (
                    <div className='mt-4 p-4 bg-green-50 border border-green-200 rounded-lg'>
                        <p className='text-green-700 font-medium'>✓ You meet all eligibility criteria</p>
                    </div>
                )}

                {/* Documents Section */}
                <h3 className='font-semibold mt-6'>Documents</h3>
                
                {/* Uploaded Documents */}
                {uploadedDocs.length > 0 && (
                    <div className='mt-3'>
                        <p className='text-sm font-medium text-green-700 mb-2'>Uploaded ✓</p>
                        <ul className='list-none space-y-1'>
                            {uploadedDocs.map((doc, index) => (
                                <li key={index} className='text-sm text-green-600 flex items-center gap-2'>
                                    <span className='text-green-500'>✓</span> {doc.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                                </li>
                            ))}
                        </ul>
                    </div>
                )}

                {/* Missing Documents */}
                <div className='mt-3'>
                    <p className='text-sm font-medium text-red-700 mb-2'>Missing ✗</p>
                    {missingDocs.length === 0 ? (
                        <p className='text-sm text-green-600'>All required documents uploaded</p>
                    ) : (
                        <ul className='list-none space-y-1'>
                            {missingDocs.map((doc, index) => (
                                <li key={index} className='text-sm text-red-600 flex items-center gap-2'>
                                    <span className='text-red-500'>✗</span> {doc.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                {/* Error Message */}
                {error && (
                    <div className='mt-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg'>
                        {error}
                    </div>
                )}

                {/* Apply Button */}
                <div className='mt-6 flex flex-col gap-3'>
                    <button 
                        disabled={!canApply} 
                        onClick={handleSubmit} 
                        className={`px-4 py-2 rounded font-medium transition ${
                            canApply 
                                ? 'bg-blue-600 text-white hover:bg-blue-700' 
                                : 'bg-gray-400 text-gray-200 cursor-not-allowed'
                        }`}
                    >
                        {isEligible ? 'Apply Now' : 'Not Eligible'}
                    </button>

                    {/* View Official Site Button */}
                    {scheme.official_link && (
                        <a 
                            href={scheme.official_link} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-center text-blue-600 underline hover:text-blue-800 text-sm"
                        >
                            Visit Official Portal
                        </a>
                    )}
                </div>
            </div>
        </div>
    )
}

export default Apply

