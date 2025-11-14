import express from 'express';
import { addSoldItem, getSoldItems, updateSoldItem, deleteSoldItem } from '../controllers/soldItemController.js';

const soldItemRouter = express.Router();

soldItemRouter.post('/', addSoldItem);
soldItemRouter.get('/', getSoldItems);
soldItemRouter.put('/:id', updateSoldItem);
soldItemRouter.delete('/:id', deleteSoldItem);

export default soldItemRouter; 