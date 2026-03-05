import mongoose from 'mongoose'

const UserSchema = new mongoose.Schema({
    // id: String,
    name: {
        type: String,
        lowercase: true,
        required: true,
        set: (value) => {
            return value.split(" ").map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(" ")
        }
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },

    password: {
        type: String,
        required: true,
        unique: true
    },

    address: {
        type: String,
        lowercase: true,
        required: true
    },

    phone_no: {
        type: String
    },

    age: {
        type: Number,
        required: true
    },

    state: {
        type: String,
        uppercase: true,
        required: true
    },

    college_name: {
        type: String,
        lowercase: true,
    },

    category: {
        type: String,
        uppercase: true,
        required: true
    },

    income: {
        type: Number
    },

    education_level: {
        type: String,
        uppercase: true,
    },

    role: {
        type: String,
        enum: ["user", "admin"],
        default: "user"
    },

    documents: [
        {
            type: { type: String },
            fileUrl: { type: String },
            uploadedAt: { type: Date, default: Date.now }
        }
    ]
},
    {

        timestamps: true
    }
)

const User = mongoose.model('user', UserSchema)

export default User