import WorkSession from '../models/WorkSession.js';

// Start a new work session
export async function startWorkSession(req, res) {
  try {
    const cashier = req.body.cashier;
    // End any previous open session for this cashier
    await WorkSession.updateMany({ cashier, endTime: null }, { endTime: new Date() });
    const session = new WorkSession({ cashier, startTime: new Date() });
    await session.save();
    res.json({ message: 'Work session started', session });
  } catch (err) {
    res.status(500).json({ message: 'Failed to start work session', error: err.message });
  }
}

// End the latest open work session for this cashier
export async function endWorkSession(req, res) {
  try {
    const cashier = req.body.cashier;
    const session = await WorkSession.findOne({ cashier, endTime: null }).sort({ startTime: -1 });
    if (!session) {
      return res.status(404).json({ message: 'No open work session found' });
    }
    session.endTime = new Date();
    await session.save();
    res.json({ message: 'Work session ended', session });
  } catch (err) {
    res.status(500).json({ message: 'Failed to end work session', error: err.message });
  }
}

// Get all work sessions
export async function getWorkSessions(req, res) {
  try {
    const sessions = await WorkSession.find().sort({ startTime: -1 });
    res.json(sessions);
  } catch (err) {
    res.status(500).json({ message: 'Failed to get work sessions', error: err.message });
  }
}

// Delete a work session
export async function deleteWorkSession(req, res) {
  try {
    const { id } = req.params;
    const session = await WorkSession.findById(id);
    
    if (!session) {
      return res.status(404).json({ message: 'Work session not found' });
    }

    await WorkSession.findByIdAndDelete(id);
    res.json({ message: 'Work session deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete work session', error: err.message });
  }
} 