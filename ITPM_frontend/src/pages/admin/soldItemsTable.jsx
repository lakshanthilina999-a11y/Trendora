import axios from "axios";
import { useEffect, useState } from "react";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

export default function SoldItemsTable() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [filtered, setFiltered] = useState([]);
  const [todayTotal, setTodayTotal] = useState(0);
  const [editItem, setEditItem] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [loading, setLoading] = useState(false);

  // Check admin status (role preferred, fallback to email)
  const isAdmin = (() => {
    const role = localStorage.getItem("userRole");
    if (role) return role === "admin";
    const email = localStorage.getItem("userEmail");
    return email && email.includes("admin");
  })();

  useEffect(() => {
    fetchSoldItems();
  }, []);

  function fetchSoldItems() {
    axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/sold-items`)
      .then(res => setItems(res.data))
      .catch(() => setItems([]));
  }

  useEffect(() => {
    let result = items;
    if (search.trim()) {
      result = result.filter(item =>
        item.itemName?.toLowerCase().includes(search.toLowerCase()) ||
        item.itemCode?.toLowerCase().includes(search.toLowerCase()) ||
        item.soldTo?.toLowerCase().includes(search.toLowerCase())
      );
    }
    if (startDate) {
      result = result.filter(item => new Date(item.soldAt) >= new Date(startDate));
    }
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23,59,59,999);
      result = result.filter(item => new Date(item.soldAt) <= end);
    }
    setFiltered(result);

    // Calculate today's total
    const today = new Date();
    const todayStr = today.toISOString().slice(0,10);
    const todaySales = items.filter(item => item.soldAt && new Date(item.soldAt).toISOString().slice(0,10) === todayStr);
    const total = todaySales.reduce((sum, item) => sum + (item.sellingPrice * item.quantitySold), 0);
    setTodayTotal(total);
  }, [items, search, startDate, endDate]);

  function handleDownloadInvoice(data, title) {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text(title, 14, 18);
    doc.setFontSize(11);
    doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 26);
    autoTable(doc, {
      startY: 32,
      head: [["Item Code", "Name", "Selling Price", "Quantity Sold", "Sold To", "Sold At"]],
      body: data.map(item => [
        item.itemCode,
        item.itemName,
        item.sellingPrice,
        item.quantitySold,
        item.soldTo,
        new Date(item.soldAt).toLocaleString()
      ]),
      styles: { fontSize: 10, cellPadding: 3 },
      headStyles: { fillColor: [66, 135, 245], textColor: 255, fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [240, 240, 240] }
    });
    const total = data.reduce((sum, item) => sum + (item.sellingPrice * item.quantitySold), 0);
    doc.text(`Total Sales: LKR ${total.toFixed(2)}`, 14, doc.lastAutoTable.finalY + 10);
    doc.save(`${title.replace(/\s+/g, '_').toLowerCase()}_${new Date().toISOString().slice(0,10)}.pdf`);
  }

  // Edit functionality
  function openEdit(item) {
    setEditItem(item);
    setEditForm({
      itemName: item.itemName,
      sellingPrice: item.sellingPrice,
      quantitySold: item.quantitySold,
      soldTo: item.soldTo,
      soldAt: item.soldAt ? new Date(item.soldAt).toISOString().slice(0,16) : ""
    });
  }
  function closeEdit() {
    setEditItem(null);
    setEditForm({});
  }
  async function handleEditSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.put(`${import.meta.env.VITE_BACKEND_URL}/api/sold-items/${editItem._id}`, editForm);
      closeEdit();
      fetchSoldItems();
    } catch (err) {
      alert("Failed to update sold item");
    } finally {
      setLoading(false);
    }
  }

  // Delete functionality
  async function handleDelete(item) {
    if (!window.confirm("Are you sure you want to delete this sold item?")) return;
    setLoading(true);
    try {
      await axios.delete(`${import.meta.env.VITE_BACKEND_URL}/api/sold-items/${item._id}`);
      fetchSoldItems();
    } catch (err) {
      alert("Failed to delete sold item");
    } finally {
      setLoading(false);
    }
  }

  // Today's sales data
  const today = new Date();
  const todayStr = today.toISOString().slice(0,10);
  const todaySales = items.filter(item => item.soldAt && new Date(item.soldAt).toISOString().slice(0,10) === todayStr);

  return (
    <div className="w-full h-full flex flex-col items-center p-4">
      <h1 className="text-lg font-bold mb-4">Sold Items</h1>
      <div className="flex flex-wrap gap-4 mb-4 w-full max-w-4xl items-end">
        <input
          type="text"
          placeholder="Search by name, code, or customer..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="border p-2 rounded w-64"
        />
        <div className="flex flex-col">
          <label className="text-xs mb-1">Start Date</label>
          <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="border p-2 rounded" />
        </div>
        <div className="flex flex-col">
          <label className="text-xs mb-1">End Date</label>
          <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="border p-2 rounded" />
        </div>
        <button
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          onClick={() => handleDownloadInvoice(filtered, "Sold Items Invoice")}
          disabled={filtered.length === 0}
        >
          Download Invoice (Filtered)
        </button>
        <button
          className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
          onClick={() => handleDownloadInvoice(todaySales, "Today Sale Invoice")}
          disabled={todaySales.length === 0}
        >
          Download Today's Invoice
        </button>
      </div>
      <div className="w-full max-w-4xl flex justify-end mb-2">
        <div className="bg-yellow-100 text-yellow-800 px-4 py-2 rounded font-semibold">
          Today's Sale Total: LKR {todayTotal.toFixed(2)}
        </div>
      </div>
      <div className="w-full overflow-x-auto max-w-4xl">
        <table className="min-w-full border">
          <thead>
            <tr className="bg-gray-100">
              <th className="p-2 border">Item Code</th>
              <th className="p-2 border">Name</th>
              <th className="p-2 border">Selling Price</th>
              <th className="p-2 border">Quantity Sold</th>
              <th className="p-2 border">Sold To</th>
              <th className="p-2 border">Sold At</th>
              {isAdmin && <th className="p-2 border">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {filtered.map(item => (
              <tr key={item._id} className="hover:bg-gray-50">
                <td className="p-2 border text-center">{item.itemCode}</td>
                <td className="p-2 border text-center">{item.itemName}</td>
                <td className="p-2 border text-center">{item.sellingPrice}</td>
                <td className="p-2 border text-center">{item.quantitySold}</td>
                <td className="p-2 border text-center">{item.soldTo}</td>
                <td className="p-2 border text-center">{new Date(item.soldAt).toLocaleString()}</td>
                {isAdmin && (
                  <td className="p-2 border text-center space-x-2">
                    <button onClick={() => openEdit(item)} className="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-700">Edit</button>
                    <button onClick={() => handleDelete(item)} className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-700">Delete</button>
                  </td>
                )}
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={isAdmin ? 7 : 6} className="text-center p-4 text-gray-400">No sold items found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
      {/* Edit Modal */}
      {isAdmin && editItem && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
          <form onSubmit={handleEditSubmit} className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md space-y-4">
            <h2 className="text-lg font-bold mb-2">Edit Sold Item</h2>
            <div>
              <label className="block text-sm mb-1">Name</label>
              <input type="text" value={editForm.itemName} onChange={e => setEditForm(f => ({...f, itemName: e.target.value}))} className="border p-2 rounded w-full" required />
            </div>
            <div>
              <label className="block text-sm mb-1">Selling Price</label>
              <input type="number" value={editForm.sellingPrice} onChange={e => setEditForm(f => ({...f, sellingPrice: e.target.value}))} className="border p-2 rounded w-full" required />
            </div>
            <div>
              <label className="block text-sm mb-1">Quantity Sold</label>
              <input type="number" value={editForm.quantitySold} onChange={e => setEditForm(f => ({...f, quantitySold: e.target.value}))} className="border p-2 rounded w-full" required />
            </div>
            <div>
              <label className="block text-sm mb-1">Sold To</label>
              <input type="text" value={editForm.soldTo} onChange={e => setEditForm(f => ({...f, soldTo: e.target.value}))} className="border p-2 rounded w-full" required />
            </div>
            <div>
              <label className="block text-sm mb-1">Sold At</label>
              <input type="datetime-local" value={editForm.soldAt} onChange={e => setEditForm(f => ({...f, soldAt: e.target.value}))} className="border p-2 rounded w-full" required />
            </div>
            <div className="flex gap-2 justify-end mt-4">
              <button type="button" onClick={closeEdit} className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400">Cancel</button>
              <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700" disabled={loading}>{loading ? "Saving..." : "Save"}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
} 