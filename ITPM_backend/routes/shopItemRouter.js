import express from 'express';
import { addShopItem, getShopItems, updateShopItem, deleteShopItem, getShopItemByCode } from '../controllers/shopItemController.js';

const shopItemRouter = express.Router();

shopItemRouter.post('/', addShopItem);
shopItemRouter.get('/', getShopItems);
shopItemRouter.get('/:itemCode', getShopItemByCode);
shopItemRouter.put('/:itemCode', updateShopItem);
shopItemRouter.delete('/:itemCode', deleteShopItem);

export default shopItemRouter; 