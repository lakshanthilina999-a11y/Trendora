import SoldItem from "../models/soldItem.js";
import ShopItem from "../models/shopItem.js";
import mongoose from "mongoose";

export async function addSoldItem(req, res) {
    const data = req.body;
    
    // Start a session for the transaction
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        // Validate required fields
        const requiredFields = ['itemCode', 'itemName', 'sellingPrice', 'quantitySold', 'soldTo', 'customerContact'];
        const missingFields = requiredFields.filter(field => !data[field]);
        if (missingFields.length > 0) {
            return res.status(400).json({ 
                message: "Missing required fields", 
                fields: missingFields 
            });
        }

        // Validate numeric fields
        if (isNaN(Number(data.sellingPrice)) || Number(data.sellingPrice) <= 0) {
            return res.status(400).json({ message: "Invalid selling price" });
        }
        if (isNaN(Number(data.quantitySold)) || Number(data.quantitySold) <= 0) {
            return res.status(400).json({ message: "Invalid quantity" });
        }

        // Find and lock the shop item for update
        const shopItem = await ShopItem.findOne(
            { itemCode: data.itemCode },
            null,
            { session }
        );

        if (!shopItem) {
            await session.abortTransaction();
            session.endSession();
            return res.status(404).json({ message: "Shop item not found" });
        }

        // Validate quantity
        if (shopItem.quantityAvailable < Number(data.quantitySold)) {
            await session.abortTransaction();
            session.endSession();
            return res.status(400).json({ 
                message: "Not enough quantity available",
                available: shopItem.quantityAvailable,
                requested: Number(data.quantitySold)
            });
        }

        // Update shop item quantity
        shopItem.quantityAvailable -= Number(data.quantitySold);
        await shopItem.save({ session });

        // Create and save the sold item
        const newSoldItem = new SoldItem({
            ...data,
            sellingPrice: Number(data.sellingPrice),
            quantitySold: Number(data.quantitySold)
        });
        await newSoldItem.save({ session });

        // Commit the transaction
        await session.commitTransaction();
        session.endSession();

        res.json({ 
            message: "Sold item recorded successfully",
            remainingQuantity: shopItem.quantityAvailable
        });

    } catch (error) {
        // Rollback the transaction on any error
        await session.abortTransaction();
        session.endSession();

        // Handle specific MongoDB validation errors
        if (error.name === 'ValidationError') {
            const validationErrors = Object.keys(error.errors).map(key => ({
                field: key,
                message: error.errors[key].message
            }));
            return res.status(400).json({ 
                message: "Validation failed", 
                errors: validationErrors 
            });
        }

        console.error('Error recording sold item:', error);
        res.status(500).json({ 
            message: "Failed to record sold item", 
            error: error.message 
        });
    }
}

export async function getSoldItems(req, res) {
    try {
        const items = await SoldItem.find();
        res.json(items);
    } catch (e) {
        res.status(500).json({ message: "Failed to get sold items" });
    }
}

export async function updateSoldItem(req, res) {
    try {
        const { id } = req.params;
        const update = req.body;
        const updated = await SoldItem.findByIdAndUpdate(id, update, { new: true });
        if (!updated) return res.status(404).json({ message: "Sold item not found" });
        res.json({ message: "Sold item updated", item: updated });
    } catch (error) {
        res.status(500).json({ message: "Failed to update sold item", error: error.message });
    }
}

export async function deleteSoldItem(req, res) {
    try {
        const { id } = req.params;
        const deleted = await SoldItem.findByIdAndDelete(id);
        if (!deleted) return res.status(404).json({ message: "Sold item not found" });
        res.json({ message: "Sold item deleted" });
    } catch (error) {
        res.status(500).json({ message: "Failed to delete sold item", error: error.message });
    }
} 