import axios from "axios";
import { useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

export default function AddShopItemPage() {
  const [itemCode, setItemCode] = useState("");
  const [itemName, setItemName] = useState("");
  const [category, setCategory] = useState("");
  const [sellingPrice, setSellingPrice] = useState("");
  const [buyingPrice, setBuyingPrice] = useState("");
  const [quantityAvailable, setQuantityAvailable] = useState("");
  const [itemDescription, setItemDescription] = useState("");
  const [warrantyPeriod, setWarrantyPeriod] = useState("");
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();

  const categories = ['Computer Parts', 'Mobile Phones', 'Films', 'Games'];

  const validateForm = () => {
    const newErrors = {};
    if (!itemCode.trim()) newErrors.itemCode = "Item code is required";
    if (!itemName.trim()) newErrors.itemName = "Item name is required";
    if (!category) newErrors.category = "Category is required";
    if (!sellingPrice) newErrors.sellingPrice = "Selling price is required";
    if (!buyingPrice) newErrors.buyingPrice = "Buying price is required";
    if (!quantityAvailable) newErrors.quantityAvailable = "Quantity is required";
    if (!itemDescription.trim()) newErrors.itemDescription = "Description is required";
    if (!warrantyPeriod) newErrors.warrantyPeriod = "Warranty period is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  async function handleAddShopItem() {
    if (!validateForm()) {
      toast.error("Please fix the errors in the form");
      return;
    }
    try {
      toast.loading("Adding shop item...");
      await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/shop-items`, {
        itemCode,
        itemName,
        category,
        sellingPrice,
        buyingPrice,
        quantityAvailable,
        itemDescription,
        warrantyPeriod
      });
      toast.dismiss();
      toast.success("Shop item added successfully");
      navigate("/admin/shop-items");
    } catch (err) {
      toast.dismiss();
      const errorMsg = err.response?.data?.message || "Shop item not added. Please try again.";
      toast.error(errorMsg);
    }
  }

  const displayError = (field) => errors[field] ? (
    <p className="text-red-500 text-sm mt-1">{errors[field]}</p>
  ) : null;

  return (
    <div className="w-full h-full flex flex-col items-center p-4">
      <h1 className="text-lg font-bold mb-4">Add New Shop Item</h1>
      <div className="w-[400px] border p-4 flex flex-col items-center gap-3 rounded-lg shadow-md">
        <label className="w-full">
          Item Code
          <input type="text" value={itemCode} onChange={e => setItemCode(e.target.value)} className={`w-full mt-1 p-2 border rounded ${errors.itemCode ? "border-red-500" : ""}`} placeholder="Enter item code" />
          {displayError("itemCode")}
        </label>
        <label className="w-full">
          Item Name
          <input type="text" value={itemName} onChange={e => setItemName(e.target.value)} className={`w-full mt-1 p-2 border rounded ${errors.itemName ? "border-red-500" : ""}`} placeholder="Enter item name" />
          {displayError("itemName")}
        </label>
        <label className="w-full">
          Category
          <select 
            value={category} 
            onChange={e => setCategory(e.target.value)} 
            className={`w-full mt-1 p-2 border rounded ${errors.category ? "border-red-500" : ""}`}
          >
            <option value="">Select a category</option>
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
          {displayError("category")}
        </label>
        <label className="w-full">
          Selling Price
          <input type="number" value={sellingPrice} onChange={e => setSellingPrice(e.target.value)} className={`w-full mt-1 p-2 border rounded ${errors.sellingPrice ? "border-red-500" : ""}`} placeholder="Enter selling price" min="0" />
          {displayError("sellingPrice")}
        </label>
        <label className="w-full">
          Buying Price
          <input type="number" value={buyingPrice} onChange={e => setBuyingPrice(e.target.value)} className={`w-full mt-1 p-2 border rounded ${errors.buyingPrice ? "border-red-500" : ""}`} placeholder="Enter buying price" min="0" />
          {displayError("buyingPrice")}
        </label>
        <label className="w-full">
          Quantity Available
          <input type="number" value={quantityAvailable} onChange={e => setQuantityAvailable(e.target.value)} className={`w-full mt-1 p-2 border rounded ${errors.quantityAvailable ? "border-red-500" : ""}`} placeholder="Enter quantity" min="0" />
          {displayError("quantityAvailable")}
        </label>
        <label className="w-full">
          Description
          <textarea value={itemDescription} onChange={e => setItemDescription(e.target.value)} className={`w-full mt-1 p-2 border rounded ${errors.itemDescription ? "border-red-500" : ""}`} placeholder="Enter item description" rows="3" />
          {displayError("itemDescription")}
        </label>
        <label className="w-full">
          Warranty Period
          <input type="text" value={warrantyPeriod} onChange={e => setWarrantyPeriod(e.target.value)} className={`w-full mt-1 p-2 border rounded ${errors.warrantyPeriod ? "border-red-500" : ""}`} placeholder="e.g. 12 months, 2 years" />
          {displayError("warrantyPeriod")}
        </label>
        <button onClick={handleAddShopItem} className="w-full p-2 bg-blue-600 text-white rounded hover:bg-blue-700">Add Shop Item</button>
      </div>
    </div>
  );
} 