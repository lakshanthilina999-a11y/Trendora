// import React, { useState, useEffect } from "react";
// import { useLocation } from "react-router-dom";
// import "./Adddetails.css";  

// function Adddetails() {
//   const location = useLocation();
//   const priceFromProduct = location.state?.price || 0;
//   const eventName = location.state?.event || "";

//   const [formData, setFormData] = useState({
//     name: "",
//     address: "",
//     event: eventName,
//     num_participant: "",
//   });
//   const [error, setError] = useState("");

//   const handleChange = (e) => {
//     const { name, value } = e.target;

//     if (name === "num_participant") {
//       if (!/^\d*$/.test(value)) {
//         setError("Please enter a valid number.");
//         return;
//       } else {
//         setError("");
//       }
//     }

//     setFormData({
//       ...formData,
//       [name]: value,
//     });
//   };

//   const handleSubmit = (e) => {
//     e.preventDefault();

//     const num = parseInt(formData.num_participant);
//     if (!num || num <= 0) {
//       setError("Participants must be at least 1.");
//       return;
//     }

//     const totalCost = num * priceFromProduct;

//     fetch("http://localhost:3002/supplier/addsuppliers", {
//       method: "POST",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify(formData),
//     }).then(() => {
//       alert(`Name: ${formData.name}\nAddress: ${formData.address}\nEvent: ${formData.event}\nTotal Cost: LKR ${totalCost}`);
//     });
//   };

//   return (
//     <div className="form-container">
//       <h2 className="form-title">Enter Your Details</h2>
//       <form onSubmit={handleSubmit} className="form">
//         <div className="form-group">
//           <label>Name</label>
//           <input type="text" name="name" value={formData.name} onChange={handleChange} required />
//         </div>
//         <div className="form-group">
//           <label>Address</label>
//           <textarea name="address" value={formData.address} onChange={handleChange} required></textarea>
//         </div>
//         <div className="form-group">
//           <label>Event</label>
//           <input type="text" name="event" value={formData.event} onChange={handleChange} required readOnly />
//         </div>
//         <div className="form-group">
//           <label>Number of Participants</label>
//           <input 
//             type="number" 
//             name="num_participant" 
//             value={formData.num_participant} 
//             onChange={handleChange} 
//             min="1"
//             required 
//           />
//           {error && <p className="error-message">{error}</p>}
//         </div>
//         <button type="submit" className="submit-button">Payment</button>
//       </form>
//     </div>
//   );
// }

// export default Adddetails;
import React, { useState, useEffect } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { FaUser, FaMapMarkerAlt, FaCalendarAlt, FaUsers, FaArrowRight } from "react-icons/fa";
import "./Adddetails.css";  

function Adddetails() {
  const location = useLocation();
  const navigate = useNavigate();
  const priceFromProduct = location.state?.price || 0;
  const eventName = location.state?.event || "";

  const [formData, setFormData] = useState({
    name: "",
    address: "",
    event: eventName,
    num_participant: "",
  });
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "num_participant") {
      if (!/^\d*$/.test(value)) {
        setError("Please enter a valid number.");
        return;
      } else {
        setError("");
      }
    }

    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const num = parseInt(formData.num_participant);
    if (!num || num <= 0) {
      setError("Participants must be at least 1.");
      return;
    }

    const totalCost = num * priceFromProduct;

    try {
      const response = await fetch("http://localhost:3002/supplier/addsuppliers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        const result = await response.json();
        // Redirect to order summary page with the user's name and form data
        navigate(`/order-summary/${formData.name}`, {
          state: {
            orderDetails: formData,
            totalAmount: totalCost,
            pricePerTicket: priceFromProduct
          }
        });
      } else {
        alert("Failed to submit details. Please try again.");
      }
    } catch (error) {
      console.error("Error submitting form:", error);
      alert("An error occurred. Please try again.");
    }
  };

  return (
    <div className="form-container">
      <h2 className="form-title">Enter Your Details</h2>
      <form onSubmit={handleSubmit} className="form">
        <div className="form-group">
          <label><FaUser className="input-icon" /> Name</label>
          <input 
            type="text" 
            name="name" 
            value={formData.name} 
            onChange={handleChange} 
            required 
            placeholder="Enter your full name"
          />
        </div>
        <div className="form-group">
          <label><FaMapMarkerAlt className="input-icon" /> Address</label>
          <textarea 
            name="address" 
            value={formData.address} 
            onChange={handleChange} 
            required
            placeholder="Enter your address"
          ></textarea>
        </div>
        <div className="form-group">
          <label><FaCalendarAlt className="input-icon" /> Event</label>
          <input 
            type="text" 
            name="event" 
            value={formData.event} 
            onChange={handleChange} 
            required 
            readOnly 
            className="readonly-input"
          />
        </div>
        <div className="form-group">
          <label><FaUsers className="input-icon" /> Number of Participants</label>
          <input 
            type="number" 
            name="num_participant" 
            value={formData.num_participant} 
            onChange={handleChange} 
            min="1"
            required 
            placeholder="Enter number of participants"
          />
          {error && <p className="error-message">{error}</p>}
        </div>
        <button type="submit" className="submit-button">
          Proceed to Payment <FaArrowRight className="button-icon" />
        </button>
      </form>
    </div>
  );
}

export default Adddetails;