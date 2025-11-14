import express from 'express';
import { startWorkSession, endWorkSession, getWorkSessions, deleteWorkSession } from '../controllers/workSessionController.js';

const workSessionRouter = express.Router();

workSessionRouter.post('/start', startWorkSession);
workSessionRouter.post('/end', endWorkSession);
workSessionRouter.get('/', getWorkSessions);
workSessionRouter.delete('/:id', deleteWorkSession);

export default workSessionRouter; 