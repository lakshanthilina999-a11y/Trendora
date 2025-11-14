import ShopItem from "../models/shopItem.js";

export function addShopItem(req, res) {
    const data = req.body;
    const newShopItem = new ShopItem(data);
    newShopItem.save()
        .then(() => {
            res.json({ message: "Shop item added successfully" });
        })
        .catch((error) => {
            res.status(500).json({ message: "Shop item addition failed", error: error.message });
        });
}

export async function getShopItems(req, res) {
    try {
        const items = await ShopItem.find();
        res.json(items);
    } catch (e) {
        res.status(500).json({ message: "Failed to get shop items" });
    }
}

export async function getShopItemByCode(req, res) {
    try {
        const itemCode = req.params.itemCode;
        const item = await ShopItem.findOne({ itemCode: itemCode });
        if (!item) {
            return res.status(404).json({ message: "Shop item not found" });
        }
        res.json(item);
    } catch (error) {
        res.status(500).json({ message: "Failed to get shop item", error: error.message });
    }
}

export async function updateShopItem(req, res) {
    try {
        const itemCode = req.params.itemCode;
        const data = req.body;
        const result = await ShopItem.updateOne({ itemCode: itemCode }, data);
        if (result.matchedCount === 0) {
            res.status(404).json({ message: "Shop item not found with the specified code" });
            return;
        }
        res.json({ message: "Shop item updated successfully" });
    } catch (error) {
        res.status(500).json({ message: "Failed to update shop item" });
    }
}

export async function deleteShopItem(req, res) {
    try {
        const itemCode = req.params.itemCode;
        await ShopItem.deleteOne({ itemCode: itemCode });
        res.json({ message: "Shop item deleted successfully" });
    } catch (e) {
        res.status(500).json({ message: "Failed to delete shop item" });
    }
} 