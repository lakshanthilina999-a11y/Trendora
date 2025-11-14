import mongoose from "mongoose";

const cardSchema = new mongoose.Schema({
    cardHolder: {
        type: String,
        required: true
    },
    cardNumber: {
        type: String,
        required: true,
        // Store only last 4 digits for security
        set: (number) => '****-****-****-' + number.slice(-4)
    },
    expiryDate: {
        type: String,
        required: true
    },
    isDefault: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

export default mongoose.model('Card', cardSchema);