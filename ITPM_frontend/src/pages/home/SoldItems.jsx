import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

export default function SoldItems() {
  const [soldItems, setSoldItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date();
    return today.toISOString().slice(0, 10);
  });

  useEffect(() => {
    setLoading(true);
    axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/sold-items`)
      .then(res => {
        setSoldItems(res.data);
        setLoading(false);
      })
      .catch(err => {
        setError('Failed to fetch sold items');
        setLoading(false);
      });
  }, []);

  // Filter sold items by selected date
  const filteredItems = soldItems.filter(item => {
    if (!item.soldAt) return false;
    const itemDate = new Date(item.soldAt).toISOString().slice(0, 10);
    return itemDate === selectedDate;
  });

  // Calculate grand total
  const grandTotal = filteredItems.reduce((sum, item) => sum + (item.sellingPrice * item.quantitySold), 0);

  // Download invoice as PDF
  const handleDownloadInvoice = () => {
    if (filteredItems.length === 0) return;
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text('Trendora - Sold Items Invoice', 14, 18);
    doc.setFontSize(12);
    doc.text(`Date: ${selectedDate}`, 14, 28);
    autoTable(doc, {
      startY: 36,
      head: [[
        'Item Code', 'Name', 'Selling Price', 'Quantity Sold', 'Sold To', 'Contact', 'Sold At', 'Total'
      ]],
      body: filteredItems.map(item => [
        item.itemCode,
        item.itemName,
        item.sellingPrice,
        item.quantitySold,
        item.soldTo,
        item.customerContact,
        item.soldAt ? new Date(item.soldAt).toLocaleString() : '-',
        (item.sellingPrice * item.quantitySold).toFixed(2)
      ]),
      styles: { fontSize: 10 },
      headStyles: { fillColor: [0, 180, 180], textColor: 255, halign: 'center' },
      bodyStyles: { halign: 'center' },
    });
    const tableY = doc.lastAutoTable.finalY + 10;
    doc.setFontSize(13);
    doc.text(`Grand Total: LKR ${grandTotal.toFixed(2)}`, 14, tableY);
    doc.save(`sold_items_invoice_${selectedDate}.pdf`);
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 gap-4">
        <h1 className="text-2xl font-bold">Sold Items</h1>
        <div className="flex items-center gap-2">
          <label className="font-medium">Select Date:</label>
          <input
            type="date"
            value={selectedDate}
            onChange={e => setSelectedDate(e.target.value)}
            className="border p-2 rounded"
            max={new Date().toISOString().slice(0, 10)}
          />
          <button
            onClick={handleDownloadInvoice}
            className="ml-2 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
            disabled={filteredItems.length === 0}
          >
            Download Invoice
          </button>
        </div>
      </div>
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
                <th className="p-2 border">Total</th>
              </tr>
            </thead>
            <tbody>
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center p-4 text-gray-400">No sold items found for this date.</td>
                </tr>
              ) : (
                filteredItems.map(item => (
                  <tr key={item._id} className="hover:bg-gray-50">
                    <td className="p-2 border text-center">{item.itemCode}</td>
                    <td className="p-2 border text-center">{item.itemName}</td>
                    <td className="p-2 border text-center">{item.sellingPrice}</td>
                    <td className="p-2 border text-center">{item.quantitySold}</td>
                    <td className="p-2 border text-center">{item.soldTo}</td>
                    <td className="p-2 border text-center">{item.customerContact}</td>
                    <td className="p-2 border text-center">{item.soldAt ? new Date(item.soldAt).toLocaleString() : '-'}</td>
                    <td className="p-2 border text-center">{(item.sellingPrice * item.quantitySold).toFixed(2)}</td>
                  </tr>
                ))
              )}
            </tbody>
            {filteredItems.length > 0 && (
              <tfoot>
                <tr>
                  <td colSpan={7} className="text-right font-bold p-2 border">Grand Total (LKR):</td>
                  <td className="text-center font-bold p-2 border">{grandTotal.toFixed(2)}</td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      )}
    </div>
  );
} 