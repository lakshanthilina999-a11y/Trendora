import React, { useState } from 'react';
import { useCart } from './CartContext';
import toast from 'react-hot-toast';
import axios from 'axios';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

export default function Cart({ isOpen, onClose }) {
  const { 
    cartItems, 
    removeFromCart, 
    clearCart, 
    updateQuantity,
    incrementQuantity,
    decrementQuantity 
  } = useCart();
  const [loading, setLoading] = useState(false);
  const [checkoutForm, setCheckoutForm] = useState({
    soldTo: '',
    customerContact: ''
  });
  const [errors, setErrors] = useState({});

  // Calculate total
  const total = cartItems.reduce((sum, item) => {
    return sum + (Number(item.sellingPrice) * item.quantity);
  }, 0);

  const handleQuantityChange = (itemCode, e) => {
    const value = parseInt(e.target.value);
    if (!isNaN(value)) {
      updateQuantity(itemCode, value);
    }
  };

  const handleDownloadInvoice = () => {
    if (cartItems.length === 0) {
      toast.error('Your cart is empty');
      return;
    }
    if (!checkoutForm.soldTo.trim() || !checkoutForm.customerContact.trim()) {
      toast.error('Please fill in customer details');
      return;
    }
    const doc = new jsPDF();
    const date = new Date();
    // Header
    doc.setFontSize(18);
    doc.text('GEOLEX INVOICE', 14, 18);
    doc.setFontSize(12);
    doc.text(`Date: ${date.toLocaleString()}`, 150, 18, { align: 'right' });
    doc.text(`Payable To: ${checkoutForm.soldTo}`, 14, 30);
    doc.text(`Contact: ${checkoutForm.customerContact}`, 14, 38);
    // Table
    autoTable(doc, {
      startY: 50,
      head: [['ITEM DESCRIPTION', 'QTY', 'PRICE (Rs.)', 'TOTAL', 'WARRANTY']],
      body: cartItems.map(item => [
        item.itemName,
        item.quantity,
        item.sellingPrice,
        (Number(item.sellingPrice) * item.quantity).toFixed(2),
        item.warrantyPeriod || '-'
      ]),
      headStyles: { fillColor: [0, 180, 180], textColor: 255, halign: 'center' },
      bodyStyles: { halign: 'center' },
      styles: { fontSize: 11, cellPadding: 3 },
      columnStyles: {
        0: { halign: 'left', cellWidth: 60 },
        1: { cellWidth: 20 },
        2: { cellWidth: 30 },
        3: { cellWidth: 30 },
        4: { cellWidth: 40 }
      }
    });
    // Totals
    const tableY = doc.lastAutoTable.finalY + 10;
    doc.setFontSize(12);
    doc.text(`SUB TOTAL: LKR ${total.toFixed(2)}`, 150, tableY, { align: 'right' });
    doc.text(`GRAND TOTAL: LKR ${total.toFixed(2)}`, 150, tableY + 10, { align: 'right' });
    // Notes
    doc.setFontSize(10);
    doc.text('NOTES:', 14, tableY + 25);
    doc.text('- Checking warranty included with this purchase.', 14, tableY + 31);
    doc.text('- Extend your warranty period by paying an additional amount. Contact us for details.', 14, tableY + 37);
    doc.text('- Warranty claims require the original invoice.', 14, tableY + 43);
    // Paid stamp
    doc.setTextColor(100, 100, 255);
    doc.setFontSize(30);
    doc.text('PAID', 120, tableY + 60, { angle: -20 });
    // Footer
    doc.setFontSize(10);
    doc.setTextColor(0, 0, 0);
    doc.text('Tel: 077 200 2747 / 077 200 2747', 14, 285);
    doc.text('No.52 New Shopping Complex, Imaduwa', 14, 290);
    doc.save(`invoice_cart_${date.getTime()}.pdf`);
  };

  const validateForm = () => {
    const newErrors = {};

    // Validate customer name
    if (!checkoutForm.soldTo.trim()) {
      newErrors.soldTo = "Customer name is required";
    } else if (checkoutForm.soldTo.trim().length < 2) {
      newErrors.soldTo = "Customer name must be at least 2 characters long";
    }

    // Validate contact number
    if (!checkoutForm.customerContact.trim()) {
      newErrors.customerContact = "Contact number is required";
    } else if (!/^[+]?\d[\d\s-]*\d$/.test(checkoutForm.customerContact.trim())) {
      newErrors.customerContact = "Please enter a valid phone number";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleCheckout = async () => {
    if (cartItems.length === 0) {
      toast.error('Your cart is empty');
      return;
    }

    // Validate form
    if (!validateForm()) {
      toast.error('Please correct the errors in the form');
      return;
    }

    setLoading(true);
    try {
      // First, check available quantities for all items
      const stockChecks = await Promise.all(
        cartItems.map(async (item) => {
          try {
            const response = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/shop-items/${item.itemCode}`);
            return { success: true, data: response.data };
          } catch (error) {
            return { 
              success: false, 
              itemName: item.itemName,
              error: error.response?.data?.message || 'Item not found'
            };
          }
        })
      );

      // Check for any failed stock checks
      const failedChecks = stockChecks.filter(check => !check.success);
      if (failedChecks.length > 0) {
        const errorMessages = failedChecks.map(check => 
          `Failed to check stock for ${check.itemName}: ${check.error}`
        );
        toast.error(errorMessages.join('\n'));
        return;
      }

      // Validate quantities
      const quantityErrors = [];
      stockChecks.forEach((check, index) => {
        const stockItem = check.data;
        const cartItem = cartItems[index];
        if (stockItem.quantityAvailable < cartItem.quantity) {
          quantityErrors.push(
            `Only ${stockItem.quantityAvailable} units available for ${cartItem.itemName}`
          );
        }
      });

      if (quantityErrors.length > 0) {
        toast.error(quantityErrors.join('\n'));
        return;
      }

      // Process each item one by one
      for (const item of cartItems) {
        try {
          const response = await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/sold-items`, {
            itemCode: item.itemCode,
            itemName: item.itemName,
            sellingPrice: Number(item.sellingPrice),
            quantitySold: Number(item.quantity),
            soldTo: checkoutForm.soldTo.trim(),
            customerContact: checkoutForm.customerContact.trim()
          });

          // Show remaining quantity warning if it's low
          const remainingQty = response.data.remainingQuantity;
          if (remainingQty <= 5) {
            toast(`Low stock alert: Only ${remainingQty} units left of ${item.itemName}`, {
              icon: '⚠️',
            });
          }

        } catch (error) {
          let errorMessage = 'Failed to process item. Please try again.';
          
          if (error.response?.data) {
            const data = error.response.data;
            if (data.message === "Validation failed" && data.errors) {
              const validationErrors = data.errors.map(err => {
                if (err.field === 'soldTo') setErrors(prev => ({ ...prev, soldTo: err.message }));
                if (err.field === 'customerContact') setErrors(prev => ({ ...prev, customerContact: err.message }));
                return err.message;
              });
              errorMessage = `Validation failed: ${validationErrors.join(', ')}`;
            }
            else if (data.message === "Missing required fields") {
              errorMessage = `Missing fields for ${item.itemName}: ${data.fields.join(', ')}`;
            }
            else if (data.message === "Not enough quantity available") {
              errorMessage = `Only ${data.available} units available for ${item.itemName} (requested ${data.requested})`;
            }
            else if (data.message) {
              errorMessage = `Error processing ${item.itemName}: ${data.message}`;
            }
            // Fallback: if errorMessage is still generic, show backend message
            if (errorMessage === 'Failed to process item. Please try again.' && data.message) {
              errorMessage = data.message;
            }
          }
          else if (error.message) {
            errorMessage = error.message;
          }
          toast.error(errorMessage);
          return;
        }
      }

      // If we get here, all items were processed successfully
      try {
        handleDownloadInvoice(); // Generate invoice
      } catch (error) {
        console.error('Failed to generate invoice:', error);
        toast.error('Order completed but failed to generate invoice. You can download it later.');
      }

      clearCart(); // Clear the cart
      onClose(); // Close the cart modal
      toast.success('Order placed successfully!');
      
    } catch (error) {
      console.error('Checkout error:', error);
      let errorMessage = 'Failed to place order. Please try again.';
      
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
        if (error.response.data.errors) {
          errorMessage += ': ' + error.response.data.errors.map(e => e.message).join(', ');
        }
      }
      
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
      <div className="bg-white rounded-lg shadow-xl p-6 m-4 max-w-xl w-full max-h-[80vh] flex flex-col">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">Shopping Cart</h2>
          <button 
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-2xl"
          >
            ×
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          {cartItems.length === 0 ? (
            <p className="text-center text-gray-500 my-8">Your cart is empty</p>
          ) : (
            <div className="space-y-4">
              {cartItems.map((item) => (
                <div 
                  key={item.itemCode} 
                  className="flex items-center justify-between border-b pb-4"
                >
                  <div className="flex-1">
                    <h3 className="font-semibold">{item.itemName}</h3>
                    <p className="text-sm text-gray-600">
                      LKR {item.sellingPrice} each
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <div className="flex items-center border rounded">
                      <button
                        onClick={() => decrementQuantity(item.itemCode)}
                        className="px-2 py-1 text-gray-600 hover:bg-gray-100"
                      >
                        -
                      </button>
                      <input
                        type="number"
                        min="1"
                        max="99"
                        value={item.quantity}
                        onChange={(e) => handleQuantityChange(item.itemCode, e)}
                        className="w-12 text-center border-x py-1"
                      />
                      <button
                        onClick={() => incrementQuantity(item.itemCode)}
                        className="px-2 py-1 text-gray-600 hover:bg-gray-100"
                      >
                        +
                      </button>
                    </div>
                    
                    <div className="text-right">
                      <p className="font-semibold">
                        LKR {(item.quantity * Number(item.sellingPrice)).toFixed(2)}
                      </p>
                      <button
                        onClick={() => removeFromCart(item.itemCode)}
                        className="text-sm text-red-500 hover:text-red-700"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {cartItems.length > 0 && (
          <div className="border-t mt-4 pt-4">
            <div className="mb-4 space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Customer Name
                </label>
                <input
                  type="text"
                  value={checkoutForm.soldTo}
                  onChange={(e) => {
                    setCheckoutForm(prev => ({ ...prev, soldTo: e.target.value }));
                    setErrors(prev => ({ ...prev, soldTo: '' }));
                  }}
                  className={`w-full p-2 border rounded ${errors.soldTo ? 'border-red-500' : ''}`}
                  placeholder="Enter customer name"
                />
                {errors.soldTo && (
                  <p className="mt-1 text-sm text-red-600">{errors.soldTo}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Contact Number
                </label>
                <input
                  type="text"
                  value={checkoutForm.customerContact}
                  onChange={(e) => {
                    setCheckoutForm(prev => ({ ...prev, customerContact: e.target.value }));
                    setErrors(prev => ({ ...prev, customerContact: '' }));
                  }}
                  className={`w-full p-2 border rounded ${errors.customerContact ? 'border-red-500' : ''}`}
                  placeholder="Enter contact number"
                />
                {errors.customerContact && (
                  <p className="mt-1 text-sm text-red-600">{errors.customerContact}</p>
                )}
              </div>
            </div>

            <div className="flex justify-between items-center mb-4">
              <span className="font-semibold">Total:</span>
              <span className="font-bold text-xl">LKR {total.toFixed(2)}</span>
            </div>
            
            <div className="flex gap-2">
              <button
                onClick={handleDownloadInvoice}
                className="flex-1 p-2 bg-green-600 text-white rounded hover:bg-green-700"
                disabled={loading}
              >
                Download Invoice
              </button>
              <button
                onClick={clearCart}
                className="flex-1 p-2 text-gray-600 border rounded hover:bg-gray-100"
                disabled={loading}
              >
                Clear Cart
              </button>
              <button
                onClick={handleCheckout}
                className="flex-1 p-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                disabled={loading}
              >
                {loading ? 'Processing...' : 'Checkout'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
} 