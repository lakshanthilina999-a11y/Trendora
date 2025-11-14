import axios from "axios";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function ShopItemsTable() {
  const [items, setItems] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/shop-items`)
      .then(res => setItems(res.data))
      .catch(() => setItems([]));
  }, []);

  const handleDelete = async (itemCode) => {
    if (!window.confirm("Are you sure you want to delete this item?")) return;
    await axios.delete(`${import.meta.env.VITE_BACKEND_URL}/api/shop-items/${itemCode}`);
    setItems(items.filter(item => item.itemCode !== itemCode));
  };

  return (
    <div className="w-full h-full flex flex-col items-center p-4">
      <h1 className="text-lg font-bold mb-4">Shop Items</h1>
      <div className="w-full overflow-x-auto">
        <table className="min-w-full border">
          <thead>
            <tr className="bg-gray-100">
              <th className="p-2 border">Item Code</th>
              <th className="p-2 border">Name</th>
              <th className="p-2 border">Selling Price</th>
              <th className="p-2 border">Buying Price</th>
              <th className="p-2 border">Quantity</th>
              <th className="p-2 border">Description</th>
              <th className="p-2 border">Warranty Period</th>
              <th className="p-2 border">Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map(item => (
              <tr key={item.itemCode} className="hover:bg-gray-50">
                <td className="p-2 border text-center">{item.itemCode}</td>
                <td className="p-2 border text-center">{item.itemName}</td>
                <td className="p-2 border text-center">{item.sellingPrice}</td>
                <td className="p-2 border text-center">{item.buyingPrice}</td>
                <td className="p-2 border text-center">{item.quantityAvailable}</td>
                <td className="p-2 border text-center">{item.itemDescription}</td>
                <td className="p-2 border text-center">{item.warrantyPeriod}</td>
                <td className="p-2 border text-center space-x-2">
                  <button onClick={() => navigate(`/admin/shop-items/edit`, { state: item })} className="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-700">Edit</button>
                  <button onClick={() => handleDelete(item.itemCode)} className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-700">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <button onClick={() => navigate("/admin/shop-items/add")} className="mt-4 p-2 bg-green-600 text-white rounded hover:bg-green-700">Add New Shop Item</button>
    </div>
  );
} 