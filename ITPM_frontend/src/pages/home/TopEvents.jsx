import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import axios from "axios";

export default function TopEvents() {
  const [topEvents, setTopEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTopEvents = async () => {
      try {
        const topRes = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/supplier/top`);
        const allProductsRes = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/products`);
        const allProducts = allProductsRes.data || [];

        const merged = topRes.data.map((top) => {
          const match = allProducts.find(
            (product) => product.name?.toLowerCase() === top._id?.toLowerCase()
          );

          return {
            ...top,
            name: match?.name || top._id,
            image: match?.image?.[0] || "/default-event.jpg",
            date: match?.date || "Date TBA",
            time: match?.time || "Time TBA",
            venue: match?.venue || "Venue TBA",
            price: match?.price || 0,
            available: match?.available !== false,
            key: match?.key || match?._id || "",
          };
        });

        setTopEvents(merged);
      } catch (err) {
        console.error("Error loading top events", err);
      } finally {
        setLoading(false);
      }
    };

    fetchTopEvents();
  }, []);

  return (
    <div className="bg-white py-20">
      <div className="container mx-auto px-4">
        <motion.h2
          className="text-3xl md:text-4xl font-bold text-center mb-16 text-gray-800"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          Trending Events
        </motion.h2>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map((_, index) => (
              <div
                key={index}
                className="bg-white rounded-xl shadow-lg overflow-hidden"
              >
                <div className="h-48 bg-gray-200 animate-pulse"></div>
                <div className="p-6 space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-3/4 animate-pulse"></div>
                  <div className="h-4 bg-gray-200 rounded w-2/4 animate-pulse"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/2 animate-pulse"></div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <motion.div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
            initial="hidden"
            animate="visible"
            variants={{
              hidden: { opacity: 0 },
              visible: {
                opacity: 1,
                transition: {
                  when: "beforeChildren",
                  staggerChildren: 0.1,
                },
              },
            }}
          >
            {topEvents.map((event) => (
              <motion.div
                key={event.key}
                variants={{
                  hidden: { opacity: 0, y: 20 },
                  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
                }}
                className="bg-white rounded-xl shadow-lg flex flex-col overflow-hidden border hover:shadow-xl transition"
              >
                <div className="h-48 w-full overflow-hidden">
                  <img
                    src={event.image}
                    alt={event.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.src = "/default-event.jpg";
                    }}
                  />
                </div>
                <div className="p-5 flex flex-col flex-1">
                  <div className="font-bold text-lg text-blue-900 mb-1 capitalize">
                    {event.name}
                  </div>
                  <div className="text-blue-700 font-semibold mb-1">
                    PRICE FROM LKR {event.price} upwards
                  </div>
                  <div
                    className={`text-sm font-semibold mb-1 ${
                      event.available ? "text-green-600" : "text-red-500"
                    }`}
                  >
                    {event.available ? "Available" : "Sold Out"}
                  </div>
                  <div className="text-blue-700 font-semibold mb-3">
                    Booked {event.count} times
                  </div>
                  <Link
                    to={`/product/${event.key}`}
                    className="mt-auto inline-block bg-blue-700 hover:bg-blue-900 text-white font-semibold px-4 py-2 rounded-lg text-center"
                  >
                    View Details
                  </Link>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
}
