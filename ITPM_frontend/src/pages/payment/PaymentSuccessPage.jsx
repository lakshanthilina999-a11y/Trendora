import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { FaCheckCircle, FaDownload, FaHome } from 'react-icons/fa';
import { jsPDF } from 'jspdf';
import Header from '../../components/header';
import { Footer } from '../../components/footer';
import './PaymentSuccessPage.css';

const PaymentSuccessPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { orderDetails, totalAmount, eventImage } = location.state || {};

  const generateTicketPDF = () => {
    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'mm'
    });

    // Set background color
    doc.setFillColor(245, 247, 255);
    doc.rect(0, 0, doc.internal.pageSize.width, doc.internal.pageSize.height, 'F');

    // Add border
    doc.setDrawColor(67, 97, 238);
    doc.setLineWidth(1);
    doc.rect(5, 5, doc.internal.pageSize.width - 10, doc.internal.pageSize.height - 10);

    // Left column (Event Info)
    doc.setFillColor(255, 255, 255);
    doc.rect(10, 10, 80, doc.internal.pageSize.height - 20, 'F');
    
    // Event image
    if (eventImage) {
      try {
        doc.addImage(eventImage, 'JPEG', 15, 15, 70, 50);
      } catch (e) {
        console.error('Error adding image:', e);
      }
    }

    // Event details
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(26, 26, 46);
    doc.setFontSize(16);
    doc.text(orderDetails.event, 15, 75, { maxWidth: 70 });
    
    doc.setFontSize(12);
    doc.setTextColor(107, 114, 128);
    doc.text('Event Ticket', 15, 85);
    
    // Ticket details
    doc.setFontSize(10);
    doc.setTextColor(26, 26, 46);
    doc.text(`Attendees: ${orderDetails.num_participant}`, 15, 100);
    doc.text(`Total Paid: LKR ${totalAmount.toFixed(2)}`, 15, 110);
    doc.text(`Purchased by: ${orderDetails.name}`, 15, 120);

    // Right column (Ticket Design)
    doc.setFillColor(67, 97, 238);
    doc.rect(95, 10, doc.internal.pageSize.width - 105, doc.internal.pageSize.height - 20, 'F');
    
    // Ticket content
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.text('ADMIT ONE', doc.internal.pageSize.width / 2, 30, { align: 'center' });
    
    doc.setFontSize(18);
    doc.text(orderDetails.event, doc.internal.pageSize.width / 2, 45, { align: 'center', maxWidth: 100 });
    
    // Decorative elements
    doc.setDrawColor(255, 255, 255);
    doc.setLineWidth(0.5);
    doc.line(95, 60, doc.internal.pageSize.width - 10, 60);
    
    // Ticket info
    doc.setFontSize(14);
    doc.text(`Attendees: ${orderDetails.num_participant}`, doc.internal.pageSize.width / 2, 75, { align: 'center' });
    doc.text(`Total: LKR ${totalAmount.toFixed(2)}`, doc.internal.pageSize.width / 2, 85, { align: 'center' });
    
    // Footer note
    doc.setFontSize(10);
    doc.text('Present this ticket at the venue entrance', doc.internal.pageSize.width / 2, 120, { align: 'center' });
    doc.text('Terms and conditions apply', doc.internal.pageSize.width / 2, 130, { align: 'center' });

    // Save the PDF
    doc.save(`ticket-${orderDetails.name.replace(/\s+/g, '-').toLowerCase()}.pdf`);
  };

  const handleDownloadTicket = () => {
    generateTicketPDF();
  };

  if (!orderDetails || !totalAmount) {
    return (
      <>
        <Header />
        <div className="error-container">
          <div className="error-icon">!</div>
          <h3>Invalid Payment Session</h3>
          <p>We couldn't find your payment details.</p>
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
      <div className="payment-success-container">
        <div className="payment-success-card">
          <div className="success-image-container">
            <img 
              src={eventImage || '/live.png'} 
              alt={orderDetails.event} 
              className="event-image"
            />
            {[...Array(20)].map((_, i) => (
              <div 
                key={i}
                className="confetti"
                style={{
                  left: `${Math.random() * 100}%`,
                  backgroundColor: `hsl(${Math.random() * 360}, 100%, 50%)`,
                  animationDelay: `${Math.random() * 2}s`,
                  width: `${Math.random() * 8 + 4}px`,
                  height: `${Math.random() * 8 + 4}px`,
                }}
              />
            ))}
          </div>

          <div className="success-details">
            <div className="success-header">
              <FaCheckCircle className="success-icon" />
              <h2>Payment Successful!</h2>
              <p>Your tickets have been reserved successfully</p>
            </div>

            <div className="success-info">
              <div className="info-row">
                <span>Event</span>
                <span>{orderDetails.event}</span>
              </div>
              <div className="info-row">
                <span>Number of Tickets</span>
                <span>{orderDetails.num_participant}</span>
              </div>
              <div className="info-row">
                <span>Purchased by</span>
                <span>{orderDetails.name}</span>
              </div>
              <div className="info-row total">
                <span>Total Amount Paid</span>
                <span>LKR {totalAmount.toFixed(2)}</span>
              </div>
            </div>

            <div className="success-actions">
              <button 
                onClick={handleDownloadTicket}
                className="download-button"
              >
                <FaDownload /> Download Ticket
              </button>
              <button 
                onClick={() => navigate('/')}
                className="home-button"
              >
                <FaHome /> Back to Home
              </button>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default PaymentSuccessPage;