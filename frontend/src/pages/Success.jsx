import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { IoMdCheckmarkCircle } from "react-icons/io";
import axios from "axios";
import { useDispatch } from "react-redux";
import { clearCart } from "../redux/slices/cartSlice";

const Success = () => {
  const [orderCreated, setOrderCreated] = useState(false);
  const [trackingId, setTrackingId] = useState("");
  const dispatch = useDispatch();

  useEffect(() => {
    // No automatic order creation from /success in the new direct pay flow (avoids duplicate entries).
    // If you're using /pay (card/upi/qr), Order is already saved in backend at /API/orders/pay.
    setOrderCreated(true);
    const pendingTracking = localStorage.getItem("lastTrackingId");
    if (pendingTracking) {
      setTrackingId(pendingTracking);
      dispatch(clearCart());
      localStorage.removeItem("pendingOrder");
    }
  }, [dispatch]);

  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center text-white text-center">
      <IoMdCheckmarkCircle className="text-green-500 text-7xl mb-4" />

      <h2 className="text-2xl font-bold mb-2">
        Payment Successful!
      </h2>

      {orderCreated ? (
        <>
          <p className="text-lg mt-2">Your Tracking ID:</p>
          <div className="bg-zinc-800 px-6 py-3 mt-2 text-xl font-bold tracking-widest rounded">
            {trackingId}
          </div>
          <p className="text-sm text-zinc-400 mt-3">Save this ID to track your order</p>
        </>
      ) : (
        <p className="text-lg mt-2">Processing your order...</p>
      )}

      <Link
        to="/track-order"
        className="mt-6 bg-red-600 hover:bg-red-700 px-8 py-3 text-sm font-bold uppercase"
      >
        Track Order
      </Link>

      <Link to="/" className="mt-3 text-zinc-400 underline">
        Go Home
      </Link>
    </div>
  );
};

export default Success;