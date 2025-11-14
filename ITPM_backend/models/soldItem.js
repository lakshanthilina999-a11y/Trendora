import mongoose from "mongoose";

const soldItemSchema = new mongoose.Schema({
    itemCode: { 
        type: String, 
        required: [true, "Item code is required"],
        trim: true
    },
    itemName: { 
        type: String, 
        required: [true, "Item name is required"],
        trim: true
    },
    sellingPrice: { 
        type: Number, 
        required: [true, "Selling price is required"],
        min: [0, "Selling price cannot be negative"]
    },
    quantitySold: { 
        type: Number, 
        required: [true, "Quantity sold is required"],
        min: [1, "Quantity must be at least 1"],
        validate: {
            validator: Number.isInteger,
            message: "Quantity must be a whole number"
        }
    },
    soldTo: { 
        type: String, 
        required: [true, "Customer name is required"],
        trim: true,
        minlength: [2, "Customer name must be at least 2 characters long"]
    },
    customerContact: { 
        type: String, 
        required: [true, "Customer contact is required"],
        trim: true,
        validate: {
            validator: function(v) {
                // Allow numbers with optional '+' prefix and optional spaces or dashes
                return /^[+]?\d[\d\s-]*\d$/.test(v);
            },
            message: props => `${props.value} is not a valid phone number!`
        }
    },
    soldAt: { 
        type: Date, 
        required: true, 
        default: Date.now 
    }
});

const SoldItem = mongoose.model("SoldItem", soldItemSchema);

export default SoldItem; 