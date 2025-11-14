import Card from '../models/card.js';

// Add a new card
export const addCard = async (req, res) => {
    try {
        const { cardHolder, cardNumber, expiryDate } = req.body;

        // Check if this is the first card
        const existingCards = await Card.find();
        const isDefault = existingCards.length === 0;

        const card = await Card.create({
            cardHolder,
            cardNumber,
            expiryDate,
            isDefault
        });

        res.status(201).json({
            success: true,
            message: "Card added successfully",
            card
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error adding card",
            error: error.message
        });
    }
};

// Get all cards
export const getCards = async (req, res) => {
    try {
        const cards = await Card.find();
        
        res.json({
            success: true,
            cards
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error fetching cards",
            error: error.message
        });
    }
};

// Update a card
export const updateCard = async (req, res) => {
    try {
        const { cardId } = req.params;
        const { cardHolder, expiryDate, isDefault } = req.body;

        // If setting this card as default, unset other default cards
        if (isDefault) {
            await Card.updateMany(
                { _id: { $ne: cardId } },
                { isDefault: false }
            );
        }

        const card = await Card.findByIdAndUpdate(
            cardId,
            { cardHolder, expiryDate, isDefault },
            { new: true }
        );

        if (!card) {
            return res.status(404).json({
                success: false,
                message: "Card not found"
            });
        }

        res.json({
            success: true,
            message: "Card updated successfully",
            card
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error updating card",
            error: error.message
        });
    }
};

// Delete a card
export const deleteCard = async (req, res) => {
    try {
        const { cardId } = req.params;

        const card = await Card.findByIdAndDelete(cardId);

        if (!card) {
            return res.status(404).json({
                success: false,
                message: "Card not found"
            });
        }

        // If the deleted card was default, make the oldest remaining card default
        if (card.isDefault) {
            const oldestCard = await Card.findOne().sort({ createdAt: 1 });
            if (oldestCard) {
                oldestCard.isDefault = true;
                await oldestCard.save();
            }
        }

        res.json({
            success: true,
            message: "Card deleted successfully"
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error deleting card",
            error: error.message
        });
    }
};