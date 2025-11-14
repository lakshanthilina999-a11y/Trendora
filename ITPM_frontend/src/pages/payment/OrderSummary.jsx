import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FaUser, FaTicketAlt, FaMapMarkerAlt, FaCalendarAlt, FaMoneyBillWave, FaShoppingCart } from 'react-icons/fa';
import './OrderSummary.css';
import Header from '../../components/header';
import { Footer } from '../../components/footer';

const OrderSummary = () => {
  const { name } = useParams();
  const navigate = useNavigate();
  const [orderDetails, setOrderDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [eventImage, setEventImage] = useState('');
  const ticketPrice = 500; // Base ticket price in LKR

  useEffect(() => {
    const fetchOrderDetails = async () => {
      try {
        const response = await axios.get(`http://localhost:3002/supplier/get/${name}`);
        setOrderDetails(response.data);
        
        // Fetch event image
        if (response.data.event) {
          try {
            const eventResponse = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/products/search/${response.data.event}`);
            if (eventResponse.data && eventResponse.data.image && eventResponse.data.image.length > 0) {
              setEventImage(eventResponse.data.image[0]);
            }
          } catch (error) {
            console.error('Error fetching event image:', error);
            // Set a default image if event image fetch fails
            setEventImage('/live.png');
          }
        }
        
        setLoading(false);
      } catch (error) {
        console.error('Error fetching order details:', error);
        setLoading(false);
      }
    };

    if (name) {
      fetchOrderDetails();
    }
  }, [name]);

  const handlePayNow = () => {
    navigate('/payment', {
      state: {
        orderDetails,
        totalAmount: totalCost
      }
    });
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading your order details...</p>
      </div>
    );
  }

  if (!orderDetails) {
    return (
      <div className="error-container">
        <div className="error-icon">!</div>
        <h3>Order Not Found</h3>
        <p>We couldn't find the order you're looking for.</p>
        <button onClick={() => navigate('/')} className="back-button">
          Go Back Home
        </button>
      </div>
    );
  }

  const totalCost = ticketPrice * orderDetails.num_participant;

  return (
    <div className="order-summary-container">
      <div className="order-summary-card">
        <div className="order-header">
          <h2>
            <FaShoppingCart className="header-icon" /> Order Summary
          </h2>
          <div className="order-status-badge">Pending Payment</div>
        </div>
        
        <div className="order-content">
          <div className="event-image-container">
            <img 
              src={eventImage || '/live.png'} 
              alt={orderDetails.event} 
              className="event-image"
            />
            <div className="event-overlay">
              <h3>{orderDetails.event}</h3>
            </div>
          </div>

          <div className="order-details-grid">
            <div className="detail-card">
              <div className="detail-icon">
                <FaUser />
              </div>
              <div className="detail-content">
                <span className="detail-label">Name</span>
                <span className="detail-value">{orderDetails.name}</span>
              </div>
            </div>

            <div className="detail-card">
              <div className="detail-icon">
                <FaCalendarAlt />
              </div>
              <div className="detail-content">
                <span className="detail-label">Event</span>
                <span className="detail-value">{orderDetails.event}</span>
              </div>
            </div>

            <div className="detail-card">
              <div className="detail-icon">
                <FaMapMarkerAlt />
              </div>
              <div className="detail-content">
                <span className="detail-label">Address</span>
                <span className="detail-value">{orderDetails.address}</span>
              </div>
            </div>

            <div className="detail-card">
              <div className="detail-icon">
                <FaTicketAlt />
              </div>
              <div className="detail-content">
                <span className="detail-label">Participants</span>
                <span className="detail-value">{orderDetails.num_participant}</span>
              </div>
            </div>

            <div className="detail-card">
              <div className="detail-icon">
                <FaMoneyBillWave />
              </div>
              <div className="detail-content">
                <span className="detail-label">Ticket Price</span>
                <span className="detail-value">LKR {ticketPrice.toFixed(2)}</span>
              </div>
            </div>
          </div>

          <div className="order-total">
            <div className="total-label">Total Amount</div>
            <div className="total-value">LKR {totalCost.toFixed(2)}</div>
          </div>

          <button className="pay-now-button" onClick={handlePayNow}>
            <span>Pay Now</span>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M5 12H19M19 12L12 5M19 12L12 19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};

export default OrderSummary;