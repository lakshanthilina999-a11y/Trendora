import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Header from '../../components/header';
import { Footer } from '../../components/footer';
import { 
  FaCreditCard, 
  FaLock, 
  FaCalendarAlt, 
  FaTicketAlt, 
  FaUser, 
  FaMoneyBillWave,
  FaArrowRight,
  FaTrash,
  FaPencilAlt,
  FaStar
} from 'react-icons/fa';
import axios from 'axios';
import toast from 'react-hot-toast';
import './PaymentPage.css';

const PaymentPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { orderDetails, totalAmount } = location.state || {};
  const [savedCards, setSavedCards] = useState([]);
  const [selectedCard, setSelectedCard] = useState(null);
  const [isEditMode, setIsEditMode] = useState(false);
  
  const [cardDetails, setCardDetails] = useState({
    cardHolder: '',
    cardNumber: '',
    expiry: '',
    cvv: '',
    saveCard: true
  });

  useEffect(() => {
    fetchSavedCards();
  }, []);

  const fetchSavedCards = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/cards`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSavedCards(response.data.cards);
    } catch (error) {
      console.error('Error fetching saved cards:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    if (name === 'cardNumber') {
      const formattedValue = value.replace(/\s/g, '').replace(/(\d{4})/g, '$1 ').trim();
      setCardDetails(prev => ({
        ...prev,
        [name]: formattedValue
      }));
      return;
    }
    
    if (name === 'expiry') {
      if (value.length === 2 && !cardDetails.expiry.includes('/')) {
        setCardDetails(prev => ({
          ...prev,
          [name]: value + '/'
        }));
        return;
      }
    }

    setCardDetails(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const token = localStorage.getItem('token');
      
      // If saving a new card
      if (cardDetails.saveCard && !isEditMode) {
        await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/cards`, {
          cardHolder: cardDetails.cardHolder,
          cardNumber: cardDetails.cardNumber.replace(/\s/g, ''),
          expiryDate: cardDetails.expiry
        }, {
          headers: { Authorization: `Bearer ${token}` }
        });
        toast.success('Card saved successfully!');
      }
      
      // If editing an existing card
      if (isEditMode && selectedCard) {
        await axios.put(`${import.meta.env.VITE_BACKEND_URL}/api/cards/${selectedCard._id}`, {
          cardHolder: cardDetails.cardHolder,
          expiryDate: cardDetails.expiry
        }, {
          headers: { Authorization: `Bearer ${token}` }
        });
        toast.success('Card updated successfully!');
        setIsEditMode(false);
      }

      // Process payment and navigate to success page
      navigate('/payment-success', {
        state: {
          orderDetails,
          totalAmount,
          eventImage: '/live.png'
        }
      });
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Error processing payment');
    }
  };

  const handleDeleteCard = async (cardId) => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${import.meta.env.VITE_BACKEND_URL}/api/cards/${cardId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Card deleted successfully');
      fetchSavedCards();
    } catch (error) {
      toast.error('Error deleting card');
    }
  };

  const handleEditCard = (card) => {
    setSelectedCard(card);
    setIsEditMode(true);
    setCardDetails({
      cardHolder: card.cardHolder,
      cardNumber: card.cardNumber,
      expiry: card.expiryDate,
      cvv: '',
      saveCard: false
    });
  };

  const handleSelectCard = (card) => {
    setSelectedCard(card);
    setCardDetails({
      cardHolder: card.cardHolder,
      cardNumber: card.cardNumber,
      expiry: card.expiryDate,
      cvv: '',
      saveCard: false
    });
  };

  if (!orderDetails || !totalAmount) {
    return (
      <>
        <Header />
        <div className="error-container">
          <div className="error-icon">!</div>
          <h3>Invalid Payment Session</h3>
          <p>We couldn't process your payment. Please try again.</p>
          <button onClick={() => navigate('/')} className="back-button">
            Go Back Home
          </button>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />
      <div className="payment-container">
        <div className="payment-grid">
          <div className="order-summary-section">
            <div className="summary-header">
              <h2><FaTicketAlt className="icon" /> Order Summary</h2>
            </div>
            
            <div className="summary-card">
              <div className="event-highlight">
                <div className="event-icon">
                  <FaCalendarAlt />
                </div>
                <h3>{orderDetails.event}</h3>
              </div>
              
              <div className="summary-details">
                <div className="detail-item">
                  <div className="detail-label">
                    <FaUser className="icon" /> Name
                  </div>
                  <div className="detail-value">{orderDetails.name}</div>
                </div>
                
                <div className="detail-item">
                  <div className="detail-label">
                    <FaTicketAlt className="icon" /> Tickets
                  </div>
                  <div className="detail-value">{orderDetails.num_participant}</div>
                </div>
                
                <div className="detail-item">
                  <div className="detail-label">
                    <FaMoneyBillWave className="icon" /> Price per ticket
                  </div>
                  <div className="detail-value">LKR 1,500.00</div>
                </div>
              </div>
              
              <div className="summary-total">
                <div className="total-label">Total Amount</div>
                <div className="total-amount">LKR {totalAmount.toFixed(2)}</div>
              </div>
            </div>

            {savedCards.length > 0 && (
              <div className="saved-cards-section">
                <h3>Saved Cards</h3>
                <div className="saved-cards-list">
                  {savedCards.map((card) => (
                    <div 
                      key={card._id} 
                      className={`saved-card ${selectedCard?._id === card._id ? 'selected' : ''}`}
                      onClick={() => handleSelectCard(card)}
                    >
                      <div className="card-info">
                        <FaCreditCard className="card-icon" />
                        <div className="card-details">
                          <span className="card-number">{card.cardNumber}</span>
                          <span className="card-holder">{card.cardHolder}</span>
                        </div>
                      </div>
                      <div className="card-actions">
                        {card.isDefault && <FaStar className="default-icon" />}
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEditCard(card);
                          }}
                          className="edit-button"
                        >
                          <FaPencilAlt />
                        </button>
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteCard(card._id);
                          }}
                          className="delete-button"
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="payment-form-section">
            <div className="payment-header">
              <h2>
                <FaCreditCard className="icon" /> 
                {isEditMode ? 'Edit Card' : 'Payment Details'}
              </h2>
              <div className="secure-badge">
                <FaLock /> Secure Payment
              </div>
            </div>

            <form onSubmit={handleSubmit} className="payment-form">
              <div className="card-visual">
                <div className="card-front">
                  <div className="card-logo">VISA</div>
                  <div className="card-number">
                    {cardDetails.cardNumber || '•••• •••• •••• ••••'}
                  </div>
                  <div className="card-bottom">
                    <div className="card-holder">
                      {cardDetails.cardHolder || 'CARD HOLDER'}
                    </div>
                    <div className="card-expiry">
                      {cardDetails.expiry || '••/••'}
                    </div>
                  </div>
                </div>
              </div>

              <div className="form-group">
                <label>Card Number</label>
                <div className="input-with-icon">
                  <FaCreditCard className="input-icon" />
                  <input
                    type="text"
                    name="cardNumber"
                    value={cardDetails.cardNumber}
                    onChange={handleInputChange}
                    placeholder="1234 5678 9012 3456"
                    maxLength="19"
                    required
                    disabled={isEditMode}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Card Holder Name</label>
                <div className="input-with-icon">
                  <FaUser className="input-icon" />
                  <input
                    type="text"
                    name="cardHolder"
                    value={cardDetails.cardHolder}
                    onChange={handleInputChange}
                    placeholder="John Doe"
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Expiry Date</label>
                  <div className="input-with-icon">
                    <FaCalendarAlt className="input-icon" />
                    <input
                      type="text"
                      name="expiry"
                      value={cardDetails.expiry}
                      onChange={handleInputChange}
                      placeholder="MM/YY"
                      maxLength="5"
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>CVV</label>
                  <div className="input-with-icon">
                    <FaLock className="input-icon" />
                    <input
                      type="password"
                      name="cvv"
                      value={cardDetails.cvv}
                      onChange={handleInputChange}
                      placeholder="•••"
                      maxLength="3"
                      required
                    />
                  </div>
                </div>
              </div>

              {!isEditMode && (
                <div className="form-group checkbox">
                  <input
                    type="checkbox"
                    id="saveCard"
                    name="saveCard"
                    checked={cardDetails.saveCard}
                    onChange={(e) => setCardDetails(prev => ({
                      ...prev,
                      saveCard: e.target.checked
                    }))}
                  />
                  <label htmlFor="saveCard">Save this card for future payments</label>
                </div>
              )}

              <button type="submit" className="pay-button">
                {isEditMode ? 'Update Card & Pay' : `Pay LKR ${totalAmount.toFixed(2)}`}
                <FaArrowRight className="button-icon" />
              </button>
            </form>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default PaymentPage;