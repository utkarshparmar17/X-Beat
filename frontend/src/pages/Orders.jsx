import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AiOutlineShopping } from "react-icons/ai";
import axios from "axios";

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        setError(null);

        const token = localStorage.getItem("token");
        const user = localStorage.getItem("user");

        console.log("=== ORDERS PAGE DEBUG ===");
        console.log("Token exists:", !!token);
        console.log("User in localStorage:", user ? JSON.parse(user) : "NO USER");
        console.log("========================");

        if (!token) {
          throw new Error("No authentication token. Please log in first.");
        }

        if (!user) {
          throw new Error("No user data. Please log in first.");
        }

        const { data } = await axios.get("http://localhost:5000/API/orders/my-orders", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        console.log("=== ORDERS DATA ===");
        console.log("Total orders:", data.length);
        if (data.length > 0) {
          data.forEach((order, idx) => {
            console.log(`Order ${idx}:`, {
              trackingId: order.trackingId,
              hasOrderItems: !!order.orderItems,
              orderItemsCount: order.orderItems?.length || 0,
              paymentMethod: order.paymentMethod,
              totalPrice: order.totalPrice,
              userId: order.user
            });
          });
        }
        console.log("==================");

        setOrders(data);
        setLoading(false);
      } catch (error) {
        console.error("❌ Error fetching orders:", error);
        console.error("Response:", error.response?.data);
        setError(error.message || "Failed to load orders");
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  return (
    <div className="bg-[#0e0e0e] min-h-screen text-white pt-20 pb-12 px-4 md:px-8 font-sans">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold mb-6 flex items-center gap-2">
          ← My Orders
        </h1>

        {/* ERROR MESSAGE */}
        {error && (
          <div className="bg-red-900/20 border border-red-600 p-4 rounded-sm mb-6 text-red-300">
            ⚠️ {error}
          </div>
        )}

        {/* LOADING STATE */}
        {loading && !error && (
          <div className="text-center py-10">
            <p className="text-zinc-400">Loading your orders...</p>
          </div>
        )}

        {/* NO AUTH */}
        {!loading && !error && orders.length === 0 && (
          <div className="bg-blue-900/20 border border-blue-600 p-4 rounded-sm mb-6 text-blue-300">
            💡 Make sure you're logged in to see your orders
          </div>
        )}

        {/* ❌ NO ORDERS */}
        {!loading && !error && orders.length === 0 ? (
          <div className="bg-[#161616] border border-zinc-800 p-10 rounded-sm text-center">
            <AiOutlineShopping className="text-6xl text-zinc-800 mx-auto mb-4" />
            <h2 className="text-xl font-bold mb-2">No Orders Yet</h2>
            <p className="text-zinc-500 text-sm mb-6">
              Looks like you haven't placed any orders yet.
            </p>

            <Link
              to="/all-products"
              className="bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-8 rounded-sm uppercase tracking-widest text-sm transition-colors"
            >
              Start Shopping
            </Link>
          </div>
        ) : !loading && !error && orders.length > 0 ? (
          /* ✅ SHOW PRODUCTS FROM ALL ORDERS */
          <div className="space-y-4">
            {orders.map((order) =>
              order.orderItems && order.orderItems.length > 0 ? (
                order.orderItems.map((item, index) => (
                  <div
                    key={`${order._id}-${index}`}
                    className="bg-[#161616] border border-zinc-800 p-4 rounded-sm flex gap-4 hover:border-zinc-700 transition-colors group cursor-pointer"
                  >
                    {/* Product Image */}
                    <div className="flex-shrink-0">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.title}
                          className="w-20 h-20 object-cover rounded bg-zinc-900"
                        />
                      ) : (
                        <div className="w-20 h-20 bg-zinc-900 rounded flex items-center justify-center">
                          <span className="text-xs text-zinc-600">No image</span>
                        </div>
                      )}
                    </div>

                    {/* Product Details */}
                    <div className="flex-1 min-w-0">
                      {/* Status */}
                      <p className="text-xs text-zinc-400 mb-2">
                        {order.isDelivered 
                          ? `Delivered on ${new Date(order.createdAt).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}` 
                          : order.isPaid 
                          ? `Shipped on ${new Date(order.createdAt).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}`
                          : `Pending on ${new Date(order.createdAt).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}`
                        }
                      </p>

                      {/* Product Title */}
                      <h3 className="text-sm font-semibold text-white break-words mb-2 line-clamp-2">
                        {item.title}
                      </h3>

                      {/* Price & Quantity */}
                      <p className="text-xs text-zinc-500 mb-3">
                        Qty: {item.qty} | Price: ₹{item.price}
                      </p>

                      {/* Rating Stars (placeholder) */}
                      <div className="flex items-center gap-1 mb-2">
                        <span className="text-sm">★ ★ ★ ★ ★</span>
                      </div>
                      <p className="text-xs text-zinc-500">Rate this product now</p>
                    </div>

                    {/* Action Arrow */}
                    <div className="flex-shrink-0 flex items-center justify-center w-8">
                      <span className="text-2xl text-zinc-600 group-hover:text-zinc-400 transition-colors">›</span>
                    </div>
                  </div>
                ))
              ) : null
            )}

            {/* If all orders have no items */}
            {orders.every(o => !o.orderItems || o.orderItems.length === 0) && (
              <div className="text-center py-10">
                <p className="text-zinc-400">No products in your orders</p>
              </div>
            )}

            {/* No more orders message */}
            {orders.length > 0 && orders.flatMap(o => o.orderItems || []).length > 0 && (
              <div className="text-center py-10 text-zinc-500 text-sm">
                No more orders
              </div>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default Orders;