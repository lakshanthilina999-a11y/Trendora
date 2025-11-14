import mongoose from "mongoose";

const shopItemSchema = new mongoose.Schema({
    itemCode: {
        type: String,
        required: true,
        unique: true
    },
    itemName: {
        type: String,
        required: true
    },
    category: {
        type: String,
        required: true,
        enum: ['Groceries & Dry Goods', 'Fresh Produce', 'Meat, Fish & Dairy', 'Household & Personal Care']
    },
    sellingPrice: {
        type: Number,
        required: true
    },
    buyingPrice: {
        type: Number,
        required: true
    },
    quantityAvailable: {
        type: Number,
        required: true
    },
    itemDescription: {
        type: String,
        required: true
    },
    warrantyPeriod: {
        type: String,
        required: true
    }
});

const ShopItem = mongoose.model("ShopItem", shopItemSchema);

export default ShopItem; 