import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from './CartContext';
import Cart from './Cart';

export default function Header() {
    const navigate = useNavigate();
    const { cartItems } = useCart();
    const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem("token"));
    const [isCartOpen, setIsCartOpen] = useState(false);

    const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);

    useEffect(() => {
      const token = localStorage.getItem("token");
      setIsAuthenticated(!!token);
    }, []);

    const handleLogout = () => {
      localStorage.removeItem("token");
      setIsAuthenticated(false);
      navigate("/");
    };

    return (
      <>
        <header className="bg-white shadow-md">
          <div className="container mx-auto px-4">
            <div className="flex justify-between items-center py-4">
              <div className="flex items-center">
                <Link to="/" className="text-xl font-semibold text-gray-800">
                  TRENDORA
                </Link>
              </div>
        
              <div className="flex items-center space-x-4">
                <Link to="/" className="text-gray-600 hover:text-gray-900">
                  Home
                </Link>
                <Link to="/shop" className="text-gray-600 hover:text-gray-900">
                  Shop
                </Link>
                <Link to="/sold-items" className="text-gray-600 hover:text-gray-900">
                  Sold Items
                </Link>
                <Link to="/work" className="text-gray-600 hover:text-gray-900">
                  Work
                </Link>

                {isAuthenticated ? (
                  <>
                    <Link 
                      to="/profile"
                      className="text-gray-600 hover:text-gray-900"
                    >
                      Profile
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="text-gray-600 hover:text-gray-900"
                    >
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link 
                      to="/login"
                      className="text-gray-600 hover:text-gray-900"
                    >
                      Login
                    </Link>
                    <Link 
                      to="/register"
                      className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                    >
                      Register
                    </Link>
                  </>
                )}

                {/* Cart Button */}
                <button
                  onClick={() => setIsCartOpen(true)}
                  className="relative p-2 text-gray-600 hover:text-gray-900"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg" 
                    className="h-6 w-6"
                    fill="none" 
                    viewBox="0 0 24 24" 
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
                    />
                  </svg>
                  {totalItems > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                      {totalItems}
                    </span>
                  )}
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Cart Modal */}
        <Cart isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
      </>
    );
}