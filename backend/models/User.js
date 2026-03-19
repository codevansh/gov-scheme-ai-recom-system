import mongoose from 'mongoose'

const UserSchema = new mongoose.Schema({
    name: {
        type: String,
        lowercase: true,
        required: true,
        set: (value) => {
            return value
                .split(" ")
                .map(word => word.charAt(0).toUpperCase() + word.slice(1))
                .join(" ")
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
        required: true
    },

    address: {
        type: String,
        lowercase: true,
        required: true
    },

    phone_no: {
        type: String,
        required: true
    },

    age: {
        type: Number,
        required: true
    },

    state: {
        type: String,
        lowercase: true,
        required: true
    },

    income: {
        type: Number,
        required: false
    },

    // New Profile Fields
    gender: {
        type: String,
        lowercase: true,
        enum: ["male", "female", "other"],
        required: false
    },

    district: {
        type: String,
        lowercase: true,
        required: false
    },

    rural_urban: {
        type: String,
        lowercase: true,
        enum: ["rural", "urban"],
        required: false
    },

    employment_status: {
        type: String,
        lowercase: true,
        enum: ["student", "unemployed", "self_employed", "salaried", "business", "farmer", "homemaker"],
        required: false
    },

    disability_status: {
        type: String,
        lowercase: true,
        enum: ["none", "yes", "pwbd"],
        required: false
    },

    bpl_status: {
        type: String,
        lowercase: true,
        enum: ["no", "yes"],
        required: false
    },

    college_name: {
        type: String,
        lowercase: true,
        required: true
    },

    category: {
        type: String,
        lowercase: true,
        required: true
    },

    education_level: {
        type: String,
        lowercase: true,
        required: true
    },

    current_year: {
        type: String,
        enum: ["1st", "2nd", "3rd", "4th", "Final", "1st_year", "2nd_year", "3rd_year", "4th_year"],
        default: "1st"
    },

    sem1_result: {
        type: Number,
        min: 0,
        max: 10,
        required: false
    },

    sem2_result: {
        type: Number,
        min: 0,
        max: 10,
        required: false
    },

    sem3_result: {
        type: Number,
        min: 0,
        max: 10,
        required: false
    },

    sem4_result: {
        type: Number,
        min: 0,
        max: 10,
        required: false
    },

    sem5_result: {
        type: Number,
        min: 0,
        max: 10,
        required: false
    },

    sem6_result: {
        type: Number,
        min: 0,
        max: 10,
        required: false
    },

    sem7_result: {
        type: Number,
        min: 0,
        max: 10,
        required: false
    },

    sem8_result: {
        type: Number,
        min: 0,
        max: 10,
        required: false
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
}, { timestamps: true })

const User = mongoose.model('user', UserSchema)

export default User