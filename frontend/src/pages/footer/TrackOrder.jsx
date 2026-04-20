import React, { useState } from 'react';
import axios from 'axios';
import FooterPageLayout from '../../components/layout/FooterPageLayout';

const TrackOrder = () => {
  const [orderId, setOrderId] = useState('');
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');

  const handleTrack = async (e) => {
    e.preventDefault();

    try {
      setError('');
      setOrder(null);

      const { data } = await axios.get(
        `http://localhost:5000/api/orders/track/${orderId}`
      );

      setOrder(data);

    } catch (err) {
      setError('Order not found');
    }
  };

  return (
    <FooterPageLayout title="Track Your Order">
      <p className="mb-8">
        Enter your Order ID below to get the latest update on your shipment.
      </p>

      <form onSubmit={handleTrack} className="max-w-md space-y-4">
        <div>
          <label className="block text-xs font-bold uppercase tracking-widest text-zinc-500 mb-2">
            Order ID
          </label>
          <input
            type="text"
            value={orderId}
            onChange={(e) => setOrderId(e.target.value)}
            placeholder="e.g. XB12345678"
            className="w-full bg-[#111] border border-zinc-700 p-3 rounded text-white focus:outline-none focus:border-red-600"
            required
          />
        </div>

        <button
          type="submit"
          className="bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-8 rounded uppercase tracking-widest transition-colors"
        >
          Track Status
        </button>
      </form>

      {/* 🔴 ERROR */}
      {error && (
        <p className="text-red-500 mt-6 font-bold">{error}</p>
      )}

      {/* ✅ ORDER RESULT */}
      {order && (
        <div className="mt-8 bg-[#111] border border-zinc-700 p-5 rounded">
          <h3 className="text-lg font-bold mb-4">Order Details</h3>

          <p><strong>Tracking ID:</strong> {order.trackingId}</p>
          <p><strong>Total:</strong> ₹{order.totalPrice}</p>

          <p>
            <strong>Status:</strong>{" "}
            {order.isDelivered
              ? "Delivered"
              : order.isPaid
              ? "Shipped"
              : "Processing"}
          </p>

          <p>
            <strong>Payment:</strong>{" "}
            {order.isPaid ? "Paid" : "Pending"}
          </p>
        </div>
      )}
    </FooterPageLayout>
  );
};

export default TrackOrder;