import axios from "axios";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { useCart } from "../../components/CartContext";

export default function Shop() {
  const [items, setItems] = useState([]);
  const [filteredItems, setFilteredItems] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [buyModal, setBuyModal] = useState({ open: false, item: null });
  const [quantitySold, setQuantitySold] = useState("");
  const [soldTo, setSoldTo] = useState("");
  const [customerContact, setCustomerContact] = useState("");
  const [formLoading, setFormLoading] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const { addToCart } = useCart();

  const categories = ['Groceries & Dry Goods', 'Fresh Produce', 'Meat, Fish & Dairy', 'Household & Personal Care'];

  useEffect(() => {
    axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/shop-items`)
      .then(res => {
        setItems(res.data);
        setFilteredItems(res.data);
      })
      .catch(() => {
        setItems([]);
        setFilteredItems([]);
      });
  }, []);

  // Search and filter function
  useEffect(() => {
    let filtered = items;
    
    // Apply category filter
    if (selectedCategory) {
      filtered = filtered.filter(item => item.category === selectedCategory);
    }

    // Apply search filter
    if (searchTerm.trim()) {
      filtered = filtered.filter(item =>
        item.itemName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.itemDescription.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.itemCode.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredItems(filtered);
  }, [searchTerm, selectedCategory, items]);

  function handleSearchChange(e) {
    setSearchTerm(e.target.value);
  }

  function clearSearch() {
    setSearchTerm("");
    setSelectedCategory("");
  }

  function openBuyModal(item) {
    setBuyModal({ open: true, item });
    setQuantitySold("");
    setSoldTo("");
    setCustomerContact("");
  }

  function closeBuyModal() {
    setBuyModal({ open: false, item: null });
    setQuantitySold("");
    setSoldTo("");
    setCustomerContact("");
  }

  function handleDownloadInvoice() {
    if (!buyModal.item || !quantitySold || !soldTo || !customerContact) {
      toast.error("Fill all fields before downloading invoice");
      return;
    }
    const doc = new jsPDF();
    const date = new Date();
    const total = Number(buyModal.item.sellingPrice) * Number(quantitySold);

    // Header
    doc.setFontSize(18);
    doc.text("GEOLEX INVOICE", 14, 18);
    doc.setFontSize(12);
    doc.text(`Date: ${date.toLocaleString()}`, 150, 18, { align: "right" });
    doc.text(`Payable To: ${soldTo}`, 14, 30);
    doc.text(`Contact: ${customerContact}`, 14, 38);
    doc.text(`Warranty: ${buyModal.item.warrantyPeriod || '-'}`, 14, 46);

    // Table
    autoTable(doc, {
      startY: 58,
      head: [["ITEM DESCRIPTION", "QTY", "PRICE (Rs.)", "TOTAL"]],
      body: [
        [
          buyModal.item.itemName,
          quantitySold,
          buyModal.item.sellingPrice,
          total.toFixed(2)
        ]
      ],
      headStyles: { fillColor: [0, 180, 180], textColor: 255, halign: 'center' },
      bodyStyles: { halign: 'center' },
      styles: { fontSize: 11, cellPadding: 3 },
      columnStyles: {
        0: { halign: 'left', cellWidth: 80 },
        1: { cellWidth: 20 },
        2: { cellWidth: 30 },
        3: { cellWidth: 30 }
      }
    });

    // Totals
    const tableY = doc.lastAutoTable.finalY + 10;
    doc.setFontSize(12);
    doc.text(`SUB TOTAL: LKR ${total.toFixed(2)}`, 150, tableY, { align: "right" });
    doc.text(`GRAND TOTAL: LKR ${total.toFixed(2)}`, 150, tableY + 10, { align: "right" });

    // Notes
    doc.setFontSize(10);
    doc.text("NOTES:", 14, tableY + 25);
    doc.text("- Checking warranty included with this purchase.", 14, tableY + 31);
    doc.text("- Extend your warranty period by paying an additional amount. Contact us for details.", 14, tableY + 37);
    doc.text("- Warranty claims require the original invoice.", 14, tableY + 43);

    // Paid stamp
    doc.setTextColor(100, 100, 255);
    doc.setFontSize(30);
    doc.text("PAID", 120, tableY + 60, { angle: -20 });

    // Footer
    doc.setFontSize(10);
    doc.setTextColor(0, 0, 0);
    doc.text("Tel: 077 200 2747 / 077 200 2747", 14, 285);
    doc.text("No.52 New Shopping Complex, Imaduwa", 14, 290);

    doc.save(`invoice_${buyModal.item.itemCode}_${date.getTime()}.pdf`);
  }

  async function handleBuyNow(e) {
    e.preventDefault();
    if (!quantitySold || !soldTo || !customerContact) {
      toast.error("Please fill all fields");
      return;
    }
    if (!buyModal.item) return;
    
    // Show confirmation dialog instead of proceeding directly
    setShowConfirmation(true);
  }

  async function confirmPurchase() {
    setFormLoading(true);
    try {
      const response = await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/sold-items`, {
        itemCode: buyModal.item.itemCode,
        itemName: buyModal.item.itemName,
        sellingPrice: buyModal.item.sellingPrice,
        quantitySold,
        soldTo,
        customerContact
      });
      if (response.data.message) {
        toast.success(response.data.message);
      } else {
        toast.success("Sale recorded successfully");
      }
      handleDownloadInvoice(); // Automatically download invoice after purchase
      closeBuyModal();
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.response?.data?.error || "Failed to record sale";
      toast.error(errorMessage);
      if (errorMessage.includes("quantity")) {
        axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/shop-items`)
          .then(res => {
            setItems(res.data);
            setFilteredItems(res.data);
          })
          .catch(() => {
            toast.error("Failed to refresh item quantities");
          });
      }
    } finally {
      setFormLoading(false);
      setShowConfirmation(false);
    }
  }

  function cancelPurchase() {
    setShowConfirmation(false);
  }

  const handleAddToCart = (item) => {
    addToCart(item);
    toast.success(`${item.itemName} added to cart`);
  };

  return (
    <div className="w-full min-h-screen bg-primary flex flex-col items-center p-6">
      <h1 className="text-2xl font-bold mb-6">Shop Items</h1>
      
      {/* Search and Filter Section */}
      <div className="w-full max-w-6xl mb-6">
        <div className="flex gap-4 mb-4">
          {/* Category Filter */}
          <div className="w-48">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">All Categories</option>
              {categories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>

          {/* Search Bar */}
          <div className="flex-1 relative">
            <input
              type="text"
              placeholder="Search items by name, description, or code..."
              value={searchTerm}
              onChange={handleSearchChange}
              className="w-full p-3 pr-12 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            {(searchTerm || selectedCategory) && (
              <button
                onClick={clearSearch}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
            {!searchTerm && !selectedCategory && (
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
            )}
          </div>
        </div>
        
        {/* Search Results Count */}
        <div className="mt-2 text-sm text-gray-600">
          {(searchTerm || selectedCategory) && (
            <span>
              Found {filteredItems.length} item{filteredItems.length !== 1 ? 's' : ''} 
              {selectedCategory && ` in "${selectedCategory}"`}
              {searchTerm && ` matching "${searchTerm}"`}
            </span>
          )}
          {!searchTerm && !selectedCategory && items.length > 0 && (
            <span>Showing all {items.length} items</span>
          )}
        </div>
      </div>

      {/* Shop Items Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-6xl">
        {filteredItems.length > 0 ? (
          filteredItems.map(item => (
            <div key={item.itemCode} className="bg-white rounded-xl shadow-lg p-6 flex flex-col border border-gray-100 hover:shadow-xl transition-shadow duration-300">
              <h2 className="text-lg font-bold mb-2">{item.itemName}</h2>
              <div className="text-blue-600 font-semibold mb-1">LKR {item.sellingPrice}</div>
              <div className="text-gray-700 mb-1">Available: {item.quantityAvailable}</div>
              <div className="text-gray-600 mb-2">{item.itemDescription}</div>
              <div className="text-xs text-gray-400 mb-2">Code: {item.itemCode}</div>
              <div className="text-xs text-gray-400 mb-2">Category: <span className="text-blue-600">{item.category}</span></div>
              <div className="text-xs text-gray-400 mb-2">Warranty: <span className="text-green-700 font-semibold">{item.warrantyPeriod}</span></div>
              <div className="text-xs text-gray-400 mb-2">Added: {item.dateAdded} {item.timeAdded}</div>
              <div className="flex gap-2 mt-auto">
                <button 
                  onClick={() => handleAddToCart(item)} 
                  className="flex-1 p-2 bg-green-600 text-white rounded hover:bg-green-700"
                >
                  Add to Cart
                </button>
                <button 
                  onClick={() => openBuyModal(item)} 
                  className="flex-1 p-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  Buy Now
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full text-center py-12">
            <div className="text-gray-500 text-lg mb-2">
              {searchTerm || selectedCategory ? 'No items found matching your criteria' : 'No items available'}
            </div>
            {(searchTerm || selectedCategory) && (
              <button
                onClick={clearSearch}
                className="text-blue-600 hover:text-blue-800 underline"
              >
                Clear filters
              </button>
            )}
          </div>
        )}
      </div>

      {/* Buy Now Modal */}
      {buyModal.open && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-lg p-8 w-full max-w-md relative">
            <button onClick={closeBuyModal} className="absolute top-2 right-2 text-gray-400 hover:text-gray-700 text-2xl">&times;</button>
            <h2 className="text-xl font-bold mb-4">Buy {buyModal.item.itemName}</h2>
            <form onSubmit={handleBuyNow} className="flex flex-col gap-3">
              <div>
                <label className="block mb-1">Quantity</label>
                <input type="number" min="1" value={quantitySold} onChange={e => setQuantitySold(e.target.value)} className="w-full p-2 border rounded" />
              </div>
              <div>
                <label className="block mb-1">Sold To</label>
                <input type="text" value={soldTo} onChange={e => setSoldTo(e.target.value)} className="w-full p-2 border rounded" placeholder="Customer name or ID" />
              </div>
              <div>
                <label className="block mb-1">Contact Number</label>
                <input type="text" value={customerContact} onChange={e => setCustomerContact(e.target.value)} className="w-full p-2 border rounded" placeholder="Customer contact number" />
              </div>
              <div className="flex gap-2 mt-2">
                <button type="button" onClick={handleDownloadInvoice} className="flex-1 p-2 bg-green-600 text-white rounded hover:bg-green-700">Download Invoice</button>
                <button type="submit" disabled={formLoading} className="flex-1 p-2 bg-blue-600 text-white rounded hover:bg-blue-700">{formLoading ? "Saving..." : "Confirm Purchase"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirmation Dialog */}
      {showConfirmation && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-[60]">
          <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-sm">
            <h3 className="text-lg font-bold mb-4">Confirm Purchase</h3>
            <p className="text-gray-600 mb-4">Are you sure you want to complete this purchase?</p>
            <div className="text-sm text-gray-600 mb-4">
              <p><strong>Item:</strong> {buyModal.item.itemName}</p>
              <p><strong>Quantity:</strong> {quantitySold}</p>
              <p><strong>Customer:</strong> {soldTo}</p>
              <p><strong>Contact:</strong> {customerContact}</p>
              <p><strong>Total:</strong> LKR {(Number(buyModal.item.sellingPrice) * Number(quantitySold)).toFixed(2)}</p>
            </div>
            <div className="flex gap-2">
              <button onClick={cancelPurchase} className="flex-1 p-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300">Cancel</button>
              <button onClick={confirmPurchase} disabled={formLoading} className="flex-1 p-2 bg-blue-600 text-white rounded hover:bg-blue-700">
                {formLoading ? "Processing..." : "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}