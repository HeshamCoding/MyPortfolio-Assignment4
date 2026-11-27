import mongoose from 'mongoose'

const ContactSchema = new mongoose.Schema({
    firstname: {
        type: String,
        trim: true,
        required: 'First name is required',
    },
    lastname: {
        type: String,
        trim: true,
        required: 'Last name is required',
    },
    email: {
        type: String,
        trim: true,
        lowercase: true,
        match: [/.+@.+\..+/, 'Please enter a valid email address'],
        required: 'Email is required',
    },
    // Optional extra fields from the portfolio's Contact form
    contactNumber: {
        type: String,
        trim: true,
        maxlength: [30, 'Contact number is too long'],
    },
    message: {
        type: String,
        trim: true,
        maxlength: [2000, 'Message must be 2000 characters or less'],
    },
    created: {
        type: Date,
        default: Date.now,
    },
})

// Third argument = exact collection name in MongoDB
export default mongoose.model('Contact', ContactSchema, 'contacts')
