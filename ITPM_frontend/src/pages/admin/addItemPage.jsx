import axios from "axios";
import { useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

export default function AddItemPage() {
  const [productKey, setProductKey] = useState("");
  const [productName, setProductName] = useState("");
  const [productPrice, setProductPrice] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [eventTime, setEventTime] = useState("");
  const [productCategory, setProductCategory] = useState("Concert");
  const [productDimension, setProductDimension] = useState("");
  const [productDescription, setProductDescription] = useState("");
  
  // Add form validation errors state
  const [errors, setErrors] = useState({});
  
  const navigate = useNavigate();

  // Validate form data
  const validateForm = () => {
    const newErrors = {};
    
    // Product key validation
    if (!productKey.trim()) {
      newErrors.productKey = "Event key is required";
    } else if (productKey.length < 3) {
      newErrors.productKey = "Event key must be at least 3 characters";
    }
    
    // Product name validation
    if (!productName.trim()) {
      newErrors.productName = "Event name is required";
    } else if (productName.length < 5) {
      newErrors.productName = "Event name must be at least 5 characters";
    }
    
    // Product price validation
    if (!productPrice) {
      newErrors.productPrice = "Price is required";
    } else if (isNaN(Number(productPrice)) || Number(productPrice) <= 0) {
      newErrors.productPrice = "Price must be a positive number";
    }
    
    // Event date validation
    if (!eventDate) {
      newErrors.eventDate = "Event date is required";
    } else {
      const selectedDate = new Date(eventDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      if (selectedDate < today) {
        newErrors.eventDate = "Event date cannot be in the past";
      }
    }
    
    // Event time validation
    if (!eventTime) {
      newErrors.eventTime = "Event time is required";
    }
    
    // Product dimension (venue) validation
    if (!productDimension.trim()) {
      newErrors.productDimension = "Event venue is required";
    }
    
    // Product description validation
    if (!productDescription.trim()) {
      newErrors.productDescription = "Event description is required";
    } else if (productDescription.trim().length < 20) {
      newErrors.productDescription = "Description must be at least 20 characters";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  async function handleAddItem() {
    // Run validation
    const isValid = validateForm();
    
    if (!isValid) {
      toast.error("Please fix the errors in the form");
      return;
    }

    const token = localStorage.getItem("token");

    if (token) {
      try {
        toast.loading("Adding event...");

        const result = await axios.post(
          `${import.meta.env.VITE_BACKEND_URL}/api/products`,
          {
            key: productKey,
            name: productName,
            price: productPrice,
            category: productCategory,
            dateAdded: eventDate,
            timeAdded: eventTime,
            description: productDescription,
            dimension: productDimension,
          },
          {
            headers: {
              Authorization: "Bearer " + token,
            },
          }
        );
        toast.dismiss();
        toast.success(result.data.message);
        navigate("/admin/items");
      } catch (err) {
        toast.dismiss();
        const errorMsg = err.response?.data?.message || "Product not added. Please try again.";
        toast.error(errorMsg);
      }
    } else {
      toast.error("You are not authorized to perform this action");
    }
  }

  // Helper function to display error message
  const displayError = (field) => {
    return errors[field] ? (
      <p className="text-red-500 text-sm mt-1">{errors[field]}</p>
    ) : null;
  };

  return (
    <div className="w-full h-full flex flex-col items-center p-4">
      <h1 className="text-lg font-bold mb-4">Add New Event</h1>
      <div className="w-[400px] border p-4 flex flex-col items-center gap-3 rounded-lg shadow-md">

        <label className="w-full">
          Event Key
          <input
            type="text"
            value={productKey}
            onChange={(e) => setProductKey(e.target.value)}
            className={`w-full mt-1 p-2 border rounded ${errors.productKey ? "border-red-500" : ""}`}
            placeholder="Enter event key"
          />
          {displayError("productKey")}
        </label>

        <label className="w-full">
          Event Name
          <input
            type="text"
            value={productName}
            onChange={(e) => setProductName(e.target.value)}
            className={`w-full mt-1 p-2 border rounded ${errors.productName ? "border-red-500" : ""}`}
            placeholder="Enter event name"
          />
          {displayError("productName")}
        </label>

        <label className="w-full">
          Event Price
          <input
            type="number"
            value={productPrice}
            onChange={(e) => setProductPrice(e.target.value)}
            className={`w-full mt-1 p-2 border rounded ${errors.productPrice ? "border-red-500" : ""}`}
            placeholder="Enter ticket price"
            min="0"
          />
          {displayError("productPrice")}
        </label>

        <label className="w-full">
          Event Date
          <input
            type="date"
            value={eventDate}
            onChange={(e) => setEventDate(e.target.value)}
            className={`w-full mt-1 p-2 border rounded ${errors.eventDate ? "border-red-500" : ""}`}
          />
          {displayError("eventDate")}
        </label>

        <label className="w-full">
          Event Time
          <input
            type="time"
            value={eventTime}
            onChange={(e) => setEventTime(e.target.value)}
            className={`w-full mt-1 p-2 border rounded ${errors.eventTime ? "border-red-500" : ""}`}
          />
          {displayError("eventTime")}
        </label>

        <label className="w-full">
          Category
          <select
            value={productCategory}
            onChange={(e) => setProductCategory(e.target.value)}
            className="w-full mt-1 p-2 border rounded"
          >
            <option value="Concert">Concert</option>
            <option value="Theatre">Theatre</option>
            <option value="Family & Others">Family & Others</option>
          </select>
        </label>

        <label className="w-full">
          Event Venue
          <input
            type="text"
            value={productDimension}
            onChange={(e) => setProductDimension(e.target.value)}
            className={`w-full mt-1 p-2 border rounded ${errors.productDimension ? "border-red-500" : ""}`}
            placeholder="Enter venue/location"
          />
          {displayError("productDimension")}
        </label>

        <label className="w-full">
          Event Description
          <textarea
            value={productDescription}
            onChange={(e) => setProductDescription(e.target.value)}
            className={`w-full mt-1 p-2 border rounded ${errors.productDescription ? "border-red-500" : ""}`}
            placeholder="Enter event description"
            rows="4"
          />
          {displayError("productDescription")}
        </label>

        <button
          onClick={handleAddItem}
          className="w-full p-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Add Event
        </button>

        <button
          onClick={() => navigate("/admin/items")}
          className="w-full p-2 bg-gray-400 text-white rounded hover:bg-gray-500"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}