import { Link } from "react-router-dom";
import { Monitor, Smartphone, Gamepad2, Headphones, ShoppingCart, Settings, Award, Users } from "lucide-react";

export function Footer() {
   
    return (
      <footer className="bg-gradient-to-r from-gray-900 to-teal-900 text-white pt-12 pb-6 flex ">
        <div className="container mx-auto px-6">
          <div className="flex flex-wrap">
            <div className="w-full md:w-1/4 mb-8">
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-teal-600 rounded-full flex items-center justify-center shadow-md mr-3">
                  <span className="text-white font-bold text-lg">G</span>
                </div>
                <h2 className="text-xl font-bold">TRENDORA</h2>
              </div>
              <p className="text-teal-200 mb-4 text-sm">
                Shop Smarter Live Better - Your one-stop destination for computers, mobiles, and gaming gear.
              </p>
              <div className="flex space-x-4">
                <a href="#" className="text-teal-200 hover:text-white transition-colors">
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z"></path></svg>
                </a>
                <a href="#" className="text-teal-200 hover:text-white transition-colors">
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
                </a>
                <a href="#" className="text-teal-200 hover:text-white transition-colors">
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M9 8h-3v4h3v12h5v-12h3.642l.358-4h-4v-1.667c0-.955.192-1.333 1.115-1.333h2.885v-5h-3.808c-3.596 0-5.192 1.583-5.192 4.615v3.385z"></path></svg>
                </a>
              </div>
            </div>
            
            <div className="w-full md:w-1/4 mb-8">
              <h3 className="font-bold text-lg mb-4 flex items-center">
                <ShoppingCart className="w-5 h-5 mr-2" />
                Shop Categories
              </h3>
              <ul className="space-y-2">
                <li>
                  <Link to="/computers" className="text-teal-200 hover:text-white transition-colors flex items-center">
                    <Monitor className="w-4 h-4 mr-2" />
                    Computers & Laptops
                  </Link>
                </li>
                <li>
                  <Link to="/mobiles" className="text-teal-200 hover:text-white transition-colors flex items-center">
                    <Smartphone className="w-4 h-4 mr-2" />
                    Mobile Phones
                  </Link>
                </li>
                <li>
                  <Link to="/gaming" className="text-teal-200 hover:text-white transition-colors flex items-center">
                    <Gamepad2 className="w-4 h-4 mr-2" />
                    Gaming Accessories
                  </Link>
                </li>
                <li>
                  <Link to="/accessories" className="text-teal-200 hover:text-white transition-colors flex items-center">
                    <Headphones className="w-4 h-4 mr-2" />
                    Tech Accessories
                  </Link>
                </li>
                <li>
                  <Link to="/repairs" className="text-teal-200 hover:text-white transition-colors flex items-center">
                    <Settings className="w-4 h-4 mr-2" />
                    Repair Services
                  </Link>
                </li>
              </ul>
            </div>
            
            <div className="w-full md:w-1/4 mb-8">
              <h3 className="font-bold text-lg mb-4 flex items-center">
                <Users className="w-5 h-5 mr-2" />
                Customer Care
              </h3>
              <ul className="space-y-2">
                <li><Link to="/warranty" className="text-teal-200 hover:text-white transition-colors">Warranty Information</Link></li>
                <li><Link to="/returns" className="text-teal-200 hover:text-white transition-colors">Returns & Exchanges</Link></li>
                <li><Link to="/support" className="text-teal-200 hover:text-white transition-colors">Technical Support</Link></li>
                <li><Link to="/installation" className="text-teal-200 hover:text-white transition-colors">Installation Services</Link></li>
                <li><Link to="/faq" className="text-teal-200 hover:text-white transition-colors">FAQ</Link></li>
                <li><Link to="/contact" className="text-teal-200 hover:text-white transition-colors">Contact Us</Link></li>
              </ul>
            </div>
            
            <div className="w-full md:w-1/4 mb-8">
              <h3 className="font-bold text-lg mb-4 flex items-center">
                <Award className="w-5 h-5 mr-2" />
                Get Latest Deals
              </h3>
              <p className="text-teal-200 mb-4 text-sm">Subscribe for exclusive offers on computers, mobiles, and gaming gear</p>
              <div className="flex">
                <input 
                  type="email" 
                  placeholder="Your email address" 
                  className="py-2 px-3 text-sm bg-teal-900 border border-teal-700 rounded-l-lg focus:outline-none focus:ring-2 focus:ring-teal-500 w-full text-white placeholder-teal-300"
                />
                <button className="bg-teal-500 hover:bg-teal-600 text-white font-bold py-2 px-4 rounded-r-lg transition-colors">
                  Join
                </button>
              </div>
              
              <div className="mt-6">
                <h4 className="font-bold mb-2 flex items-center">
                  <Monitor className="w-4 h-4 mr-2" />
                  Visit Our Store
                </h4>
                <p className="text-teal-200 text-sm">No.52 New Shopping Complex</p>
                <p className="text-teal-200 text-sm">Imaduwa, Sri Lanka</p>
                <p className="text-teal-200 text-sm mt-2">📧 info@TRENDORA.lk</p>
                <p className="text-teal-200 text-sm">📞 077 200 2747</p>
                <p className="text-teal-200 text-sm">⏰ Mon-Sat: 9AM-8PM</p>
              </div>
            </div>
          </div>
          
          <div className="border-t border-teal-800 mt-8 pt-6 flex flex-col md:flex-row justify-between items-center">
            <p className="text-teal-300 text-sm">© 2025 TRENDORA. All rights reserved. | Authorized dealer of leading tech brands</p>
            <div className="flex space-x-4 mt-4 md:mt-0">
              <div className="flex items-center">
                <div className="w-4 h-4 bg-green-500 rounded-full mr-2"></div>
                <span className="text-teal-300 text-xs">Genuine Products</span>
              </div>
              <div className="flex items-center">
                <div className="w-4 h-4 bg-blue-500 rounded-full mr-2"></div>
                <span className="text-teal-300 text-xs">Warranty Included</span>
              </div>
              <div className="flex items-center">
                <div className="w-4 h-4 bg-yellow-500 rounded-full mr-2"></div>
                <span className="text-teal-300 text-xs">Expert Support</span>
              </div>
            </div>
          </div>
        </div>
      </footer>
    );
  }