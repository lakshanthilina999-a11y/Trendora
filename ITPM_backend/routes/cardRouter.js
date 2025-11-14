import express from 'express';
import { addCard, getCards, updateCard, deleteCard } from '../controllers/cardController.js';

const cardRouter = express.Router();

cardRouter.post('/', addCard);
cardRouter.get('/', getCards);
cardRouter.put('/:cardId', updateCard);
cardRouter.delete('/:cardId', deleteCard);

export default cardRouter;