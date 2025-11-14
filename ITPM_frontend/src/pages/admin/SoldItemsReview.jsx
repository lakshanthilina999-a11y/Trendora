import React, { useEffect, useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

export default function SoldItemsReview() {
  const [soldItems, setSoldItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editItem, setEditItem] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchSoldItems();
  }, []);

  const fetchSoldItems = () => {
    setLoading(true);
    axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/sold-items`)
      .then(res => {
        setSoldItems(res.data);
        setLoading(false);
      })
      .catch(() => {
        setError('Failed to fetch sold items');
        setLoading(false);
      });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this sold item?')) return;
    try {
      await axios.delete(`${import.meta.env.VITE_BACKEND_URL}/api/sold-items/${id}`);
      toast.success('Sold item deleted');
      fetchSoldItems();
    } catch (err) {
      toast.error('Failed to delete sold item');
    }
  };

  const handleEdit = (item) => {
    setEditItem(item);
    setEditForm({
      itemCode: item.itemCode,
      itemName: item.itemName,
      sellingPrice: item.sellingPrice,
      quantitySold: item.quantitySold,
      soldTo: item.soldTo,
      customerContact: item.customerContact
    });
  };

  const handleEditChange = (e) => {
    setEditForm({ ...editForm, [e.target.name]: e.target.value });
  };

  const handleEditSave = async () => {
    setSaving(true);
    try {
      await axios.put(`${import.meta.env.VITE_BACKEND_URL}/api/sold-items/${editItem._id}`, editForm);
      toast.success('Sold item updated');
      setEditItem(null);
      fetchSoldItems();
    } catch (err) {
      toast.error('Failed to update sold item');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Sold Items Review</h1>
      {loading ? (
        <div className="text-center text-gray-500">Loading...</div>
      ) : error ? (
        <div className="text-center text-red-500">{error}</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full border border-gray-200 rounded-lg">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-2 border">Item Code</th>
                <th className="p-2 border">Name</th>
                <th className="p-2 border">Selling Price</th>
                <th className="p-2 border">Quantity Sold</th>
                <th className="p-2 border">Sold To</th>
                <th className="p-2 border">Contact</th>
                <th className="p-2 border">Sold At</th>
                <th className="p-2 border">Actions</th>
              </tr>
            </thead>
            <tbody>
              {soldItems.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center p-4 text-gray-400">No sold items found.</td>
                </tr>
              ) : (
                soldItems.map(item => (
                  <tr key={item._id} className="hover:bg-gray-50">
                    <td className="p-2 border text-center">{item.itemCode}</td>
                    <td className="p-2 border text-center">{item.itemName}</td>
                    <td className="p-2 border text-center">{item.sellingPrice}</td>
                    <td className="p-2 border text-center">{item.quantitySold}</td>
                    <td className="p-2 border text-center">{item.soldTo}</td>
                    <td className="p-2 border text-center">{item.customerContact}</td>
                    <td className="p-2 border text-center">{item.soldAt ? new Date(item.soldAt).toLocaleString() : '-'}</td>
                    <td className="p-2 border text-center space-x-2">
                      <button onClick={() => handleEdit(item)} className="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-700">Edit</button>
                      <button onClick={() => handleDelete(item._id)} className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-700">Delete</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Edit Modal */}
      {editItem && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-lg p-8 w-full max-w-md relative">
            <button onClick={() => setEditItem(null)} className="absolute top-2 right-2 text-gray-400 hover:text-gray-700 text-2xl">&times;</button>
            <h2 className="text-xl font-bold mb-4">Edit Sold Item</h2>
            <div className="flex flex-col gap-3">
              <label>
                Item Code
                <input type="text" name="itemCode" value={editForm.itemCode} onChange={handleEditChange} className="w-full p-2 border rounded" />
              </label>
              <label>
                Name
                <input type="text" name="itemName" value={editForm.itemName} onChange={handleEditChange} className="w-full p-2 border rounded" />
              </label>
              <label>
                Selling Price
                <input type="number" name="sellingPrice" value={editForm.sellingPrice} onChange={handleEditChange} className="w-full p-2 border rounded" />
              </label>
              <label>
                Quantity Sold
                <input type="number" name="quantitySold" value={editForm.quantitySold} onChange={handleEditChange} className="w-full p-2 border rounded" />
              </label>
              <label>
                Sold To
                <input type="text" name="soldTo" value={editForm.soldTo} onChange={handleEditChange} className="w-full p-2 border rounded" />
              </label>
              <label>
                Contact
                <input type="text" name="customerContact" value={editForm.customerContact} onChange={handleEditChange} className="w-full p-2 border rounded" />
              </label>
              <button onClick={handleEditSave} disabled={saving} className="mt-4 p-2 bg-blue-600 text-white rounded hover:bg-blue-700">{saving ? 'Saving...' : 'Save Changes'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
} 