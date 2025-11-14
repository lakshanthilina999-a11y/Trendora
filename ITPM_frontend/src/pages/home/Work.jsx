import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

export default function Work() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(false);
  const cashier = localStorage.getItem('userEmail') || 'Unknown';

  useEffect(() => {
    fetchSession();
    // eslint-disable-next-line
  }, []);

  const fetchSession = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/work-sessions?cashier=${cashier}`);
      // Find today's session (if any, not ended)
      const today = new Date().toISOString().slice(0, 10);
      const found = res.data.find(s => s.cashier === cashier && s.startTime.slice(0, 10) === today && !s.endTime);
      setSession(found || null);
    } catch (err) {
      setSession(null);
    } finally {
      setLoading(false);
    }
  };

  const handleStart = async () => {
    setLoading(true);
    try {
      await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/work-sessions/start`, { cashier });
      toast.success('Work started!');
      fetchSession();
    } catch (err) {
      toast.error('Failed to start work');
    } finally {
      setLoading(false);
    }
  };

  const handleEnd = async () => {
    setLoading(true);
    try {
      await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/work-sessions/end`, { cashier });
      toast.success('Work ended!');
      fetchSession();
    } catch (err) {
      toast.error('Failed to end work');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto p-6 flex flex-col items-center">
      <h1 className="text-2xl font-bold mb-6">Work Session</h1>
      <div className="mb-4 text-gray-700">Logged in as: <span className="font-semibold">{cashier}</span></div>
      <div className="flex gap-4 mb-6">
        <button
          onClick={handleStart}
          className="px-6 py-3 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50"
          disabled={!!session || loading}
        >
          Start Work
        </button>
        <button
          onClick={handleEnd}
          className="px-6 py-3 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
          disabled={!session || loading}
        >
          End Work
        </button>
      </div>
      {session && (
        <div className="bg-gray-100 p-4 rounded shadow w-full text-center">
          <div>Work started at:</div>
          <div className="font-mono text-lg">{new Date(session.startTime).toLocaleString()}</div>
          {session.endTime && (
            <>
              <div className="mt-2">Work ended at:</div>
              <div className="font-mono text-lg">{new Date(session.endTime).toLocaleString()}</div>
            </>
          )}
        </div>
      )}
    </div>
  );
} 