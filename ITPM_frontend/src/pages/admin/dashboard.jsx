import React, { useState, useEffect } from 'react';
import { FaUserClock, FaSort, FaSearch, FaTrash } from 'react-icons/fa';
import axios from 'axios';
import { toast } from 'react-hot-toast';

export default function Dashboard() {
  const [workSessions, setWorkSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sortConfig, setSortConfig] = useState({ key: 'startTime', direction: 'desc' });
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });

  // Add delete confirmation state
  const [deleteConfirm, setDeleteConfirm] = useState({ show: false, sessionId: null });

  useEffect(() => {
    const fetchWorkSessions = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/work-sessions`);
        setWorkSessions(response.data);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching work sessions:', err);
        setError('Failed to load work sessions');
        setLoading(false);
      }
    };

    fetchWorkSessions();
  }, []);

  // Function to format duration
  const formatDuration = (startTime, endTime) => {
    if (!startTime) return 'Not started';
    if (!endTime) {
      const duration = new Date() - new Date(startTime);
      const minutes = Math.floor(duration / (1000 * 60));
      const hours = Math.floor(minutes / 60);
      return `${hours}h ${minutes % 60}m (Ongoing)`;
    }
    const duration = new Date(endTime) - new Date(startTime);
    const minutes = Math.floor(duration / (1000 * 60));
    const hours = Math.floor(minutes / 60);
    return `${hours}h ${minutes % 60}m`;
  };

  // Sorting function
  const sortData = (data) => {
    return [...data].sort((a, b) => {
      if (sortConfig.key === 'duration') {
        const durationA = a.endTime ? new Date(a.endTime) - new Date(a.startTime) : new Date() - new Date(a.startTime);
        const durationB = b.endTime ? new Date(b.endTime) - new Date(b.startTime) : new Date() - new Date(b.startTime);
        return sortConfig.direction === 'asc' ? durationA - durationB : durationB - durationA;
      }
      
      if (sortConfig.key === 'status') {
        const statusA = a.endTime ? 'completed' : 'active';
        const statusB = b.endTime ? 'completed' : 'active';
        return sortConfig.direction === 'asc' 
          ? statusA.localeCompare(statusB)
          : statusB.localeCompare(statusA);
      }

      const valueA = a[sortConfig.key];
      const valueB = b[sortConfig.key];
      
      if (sortConfig.direction === 'asc') {
        return valueA < valueB ? -1 : valueA > valueB ? 1 : 0;
      } else {
        return valueA < valueB ? 1 : valueA > valueB ? -1 : 0;
      }
    });
  };

  // Filter function
  const filterData = (data) => {
    return data.filter(session => {
      // Status filter
      if (filterStatus !== 'all') {
        const sessionStatus = session.endTime ? 'completed' : 'active';
        if (sessionStatus !== filterStatus) return false;
      }

      // Search query
      if (searchQuery) {
        const searchLower = searchQuery.toLowerCase();
        if (!session.cashier.toLowerCase().includes(searchLower)) return false;
      }

      // Date range filter
      if (dateRange.start && new Date(session.startTime) < new Date(dateRange.start)) return false;
      if (dateRange.end && new Date(session.startTime) > new Date(dateRange.end)) return false;

      return true;
    });
  };

  // Handle sort
  const handleSort = (key) => {
    setSortConfig(prevConfig => ({
      key,
      direction: prevConfig.key === key && prevConfig.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  // Get filtered and sorted data
  const getProcessedWorkSessions = () => {
    let processedData = [...workSessions];
    processedData = filterData(processedData);
    processedData = sortData(processedData);
    return processedData;
  };

  // Delete function
  const handleDelete = async (sessionId) => {
    try {
      await axios.delete(`${import.meta.env.VITE_BACKEND_URL}/api/work-sessions/${sessionId}`);
      setWorkSessions(prevSessions => prevSessions.filter(session => session._id !== sessionId));
      toast.success('Work session deleted successfully');
    } catch (err) {
      console.error('Error deleting work session:', err);
      toast.error('Failed to delete work session');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading work sessions...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center text-red-600">
          <p>{error}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const activeCount = workSessions.filter(ws => !ws.endTime).length;
  const completedCount = workSessions.filter(ws => ws.endTime).length;

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-lg font-semibold text-gray-800">Work Sessions</h2>
        <div className="flex gap-2">
          <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm">
            {activeCount} Active
          </span>
          <span className="px-3 py-1 bg-gray-100 text-gray-800 rounded-full text-sm">
            {completedCount} Completed
          </span>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="mb-6 grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <FaSearch className="text-gray-400" />
          </div>
          <input
            type="text"
            placeholder="Search by cashier..."
            className="pl-10 pr-4 py-2 border rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="flex gap-2">
          <select
            className="border rounded-lg px-4 py-2 w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
          </select>
        </div>

        <div>
          <input
            type="date"
            className="border rounded-lg px-4 py-2 w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={dateRange.start}
            onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
            placeholder="Start Date"
          />
        </div>

        <div>
          <input
            type="date"
            className="border rounded-lg px-4 py-2 w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={dateRange.end}
            onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
            placeholder="End Date"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full">
          <thead className="bg-gray-50">
            <tr>
              <th 
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                onClick={() => handleSort('cashier')}
              >
                <div className="flex items-center gap-2">
                  Cashier
                  {sortConfig.key === 'cashier' && (
                    <FaSort className={sortConfig.direction === 'asc' ? 'transform rotate-180' : ''} />
                  )}
                </div>
              </th>
              <th 
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                onClick={() => handleSort('startTime')}
              >
                <div className="flex items-center gap-2">
                  Start Date & Time
                  {sortConfig.key === 'startTime' && (
                    <FaSort className={sortConfig.direction === 'asc' ? 'transform rotate-180' : ''} />
                  )}
                </div>
              </th>
              <th 
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                onClick={() => handleSort('endTime')}
              >
                <div className="flex items-center gap-2">
                  End Date & Time
                  {sortConfig.key === 'endTime' && (
                    <FaSort className={sortConfig.direction === 'asc' ? 'transform rotate-180' : ''} />
                  )}
                </div>
              </th>
              <th 
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                onClick={() => handleSort('duration')}
              >
                <div className="flex items-center gap-2">
                  Duration
                  {sortConfig.key === 'duration' && (
                    <FaSort className={sortConfig.direction === 'asc' ? 'transform rotate-180' : ''} />
                  )}
                </div>
              </th>
              <th 
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                onClick={() => handleSort('status')}
              >
                <div className="flex items-center gap-2">
                  Status
                  {sortConfig.key === 'status' && (
                    <FaSort className={sortConfig.direction === 'asc' ? 'transform rotate-180' : ''} />
                  )}
                </div>
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {getProcessedWorkSessions().length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-4 text-center text-gray-500">
                  No work sessions found
                </td>
              </tr>
            ) : (
              getProcessedWorkSessions().map((session, idx) => (
                <tr key={session._id || idx} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="h-8 w-8 bg-gray-100 rounded-full flex items-center justify-center">
                        <FaUserClock className="text-gray-500" />
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">{session.cashier}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {new Date(session.startTime).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </div>
                    <div className="text-sm text-gray-500">
                      {new Date(session.startTime).toLocaleTimeString('en-US', {
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {session.endTime ? (
                      <>
                        <div className="text-sm text-gray-900">
                          {new Date(session.endTime).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric'
                          })}
                        </div>
                        <div className="text-sm text-gray-500">
                          {new Date(session.endTime).toLocaleTimeString('en-US', {
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </div>
                      </>
                    ) : (
                      <span className="text-green-600 font-medium">Active</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {formatDuration(session.startTime, session.endTime)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      session.endTime 
                        ? 'bg-gray-100 text-gray-800'
                        : 'bg-green-100 text-green-800'
                    }`}>
                      {session.endTime ? 'Completed' : 'Active'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {deleteConfirm.show && deleteConfirm.sessionId === session._id ? (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleDelete(session._id)}
                          className="px-3 py-1 bg-red-600 text-white rounded-md hover:bg-red-700 text-sm"
                        >
                          Confirm
                        </button>
                        <button
                          onClick={() => setDeleteConfirm({ show: false, sessionId: null })}
                          className="px-3 py-1 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 text-sm"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setDeleteConfirm({ show: true, sessionId: session._id })}
                        className="text-red-600 hover:text-red-900 p-2 rounded-full hover:bg-red-50"
                        title="Delete work session"
                      >
                        <FaTrash size={16} />
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteConfirm.show && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-xl max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Confirm Delete</h3>
            <p className="text-gray-600 mb-6">Are you sure you want to delete this work session? This action cannot be undone.</p>
            <div className="flex justify-end gap-4">
              <button
                onClick={() => setDeleteConfirm({ show: false, sessionId: null })}
                className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  handleDelete(deleteConfirm.sessionId);
                  setDeleteConfirm({ show: false, sessionId: null });
                }}
                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}