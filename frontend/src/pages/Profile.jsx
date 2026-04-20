import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AiOutlineLogout, AiOutlineShopping } from "react-icons/ai";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function Profile() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);

  const user = localStorage.getItem("user") ? JSON.parse(localStorage.getItem("user")) : null;

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    navigate("/");
  };

  useEffect(() => {
    const fetchRecentOrders = async () => {
      try {
        const token = localStorage.getItem("token");
        const { data } = await axios.get("http://localhost:5000/api/orders/my-orders", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setOrders(data);
      } catch (err) {
        console.error("Failed to fetch orders:", err.response?.data?.message || err.message);
      }
    };

    fetchRecentOrders();

    if (window.location.hash === "#address") {
      const el = document.getElementById("address");
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  }, []);


  return (
    <div className="bg-[#0e0e0e] min-h-screen text-white pt-24 pb-12 px-4 md:px-10 font-sans">
      <div className="max-w-4xl mx-auto">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-zinc-800 pb-8 mb-10 gap-4">
          <div>
            <h1 className="text-3xl font-bold uppercase tracking-widest mb-2">User Profile</h1>
            <p className="text-zinc-500 text-sm">Manage your account settings and track your orders.</p>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 bg-zinc-900 hover:bg-red-600 border border-zinc-800 px-6 py-2 rounded-sm transition-all text-xs uppercase font-bold tracking-widest"
          >
            <AiOutlineLogout size={18} /> Logout
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* User Info Card */}
          <div className="lg:col-span-1 bg-[#161616] border border-zinc-800 p-8 rounded-sm h-fit">
            <div className="w-24 h-24 bg-red-600 rounded-full flex items-center justify-center text-3xl font-black mb-6 mx-auto shadow-lg shadow-red-900/20">
              {user?.name?.charAt(0).toUpperCase() || "U"}
            </div>
            <div className="text-center space-y-1" id="address">
              <h2 className="text-xl font-bold">{user?.name || "No Name"}</h2>
              <p className="text-zinc-500 text-sm">{user?.email || "No email"}</p>
              <p className="text-zinc-400 text-xs mt-1">{user?.address || "No saved address"}</p>
            </div>
          </div>

          {/* Account Overview Sections */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-[#161616] border border-zinc-800 p-6 rounded-sm">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-sm font-bold uppercase tracking-widest text-zinc-400">Recent Orders</h3>
                <Link to="/orders" className="text-red-600 text-xs font-bold hover:underline">View All</Link>
              </div>

              {orders.length === 0 ? (
                <div className="text-center py-10 border border-dashed border-zinc-800 rounded-sm">
                  <AiOutlineShopping className="text-4xl text-zinc-800 mx-auto mb-3" />
                  <p className="text-zinc-500 text-sm italic">No recent orders found.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {orders.slice(0, 3).map((order) => (
                    <div key={order._id} className="bg-[#111] border border-zinc-800 p-4 rounded-sm">
                      <div className="flex justify-between items-center gap-2 mb-2">
                        <p className="text-xs text-zinc-400">Order ID: {order.trackingId}</p>
                        <span className="text-xs text-green-400 uppercase">{order.isDelivered ? 'Delivered' : order.isPaid ? 'Paid' : 'Pending'}</span>
                      </div>
                      <p className="text-sm text-white font-semibold">₹{order.totalPrice.toLocaleString()}</p>
                      <p className="text-xs text-zinc-400">Payment: {order.paymentMethod}</p>
                      <p className="text-xs text-zinc-400">Address: {order.shippingAddress?.address}, {order.shippingAddress?.city}, {order.shippingAddress?.postalCode}, {order.shippingAddress?.country}</p>
                      <p className="text-xs text-zinc-400">Items: {order.orderItems?.length}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;