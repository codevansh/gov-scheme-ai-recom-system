import mongoose from 'mongoose'

const SchemeSchema = new mongoose.Schema({
    // id: String,
    name: {
        type: String,
        required: true
    },

    description: {
        type: String,
        required: true
    },

    state: {
        type: String,
        required: true
    },

    criteria: {
        min_age: Number,
        max_age: Number,
        min_income: Number,
        max_income: Number,
        category: [String],
        education_level: [String]
    },

    benefits: {
        type: [String]
    },

    documents_required: {
        type: [String]
    },

    official_link: {
        type: String,
        required: true
    }
},
    {

        timestamps: true
    }
)

const Scheme = mongoose.model('scheme', SchemeSchema)

export default Scheme