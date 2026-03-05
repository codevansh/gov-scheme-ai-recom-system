import mongoose from 'mongoose'

const applicationScheme = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    },
    scheme: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Scheme"
    },
    status: {
        type: String,
        enum: ["Pending", "Under Review", "Approved", "Rejected"],
        default: "Pending"
    },
    documents_used: [
        {
            type: String,
            enum: ["Pending", "Under Review", "Approved", "Rejected"],
            default: "Pending"
        }
    ]
},
    {
        timestamps: true
    }
)

const ApplicationScheme = mongoose.model('applicationschema', applicationScheme)

export default ApplicationScheme