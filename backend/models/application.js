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
            type: { type: String },
            fileUrl: { type: String }
        }
    ]
},
    {
        timestamps: true
    }
)

const ApplicationScheme = mongoose.model("Application", applicationScheme)

export default ApplicationScheme