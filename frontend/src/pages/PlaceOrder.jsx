import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { clearCart } from "../redux/slices/cartSlice";
import { Link } from "react-router-dom";
import { IoMdCheckmarkCircle } from "react-icons/io";
import QRCode from "react-qr-code";
import axios from "axios";
// Stripe tokenization is now done in backend with card details for immediate dashboard charges (test mode)

const PlaceOrder = () => {
  const dispatch = useDispatch();
  const cart = useSelector((state) => state.cart.cart) || [];

  const [orderPlaced, setOrderPlaced] = useState(false);
  const [trackingId, setTrackingId] = useState(""); // 🔥 NEW
  const [loading, setLoading] = useState(false);

  const [paymentMethod, setPaymentMethod] = useState("cod");

  const [upiId, setUpiId] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpMonth, setCardExpMonth] = useState("");
  const [cardExpYear, setCardExpYear] = useState("");
  const [cardCvc, setCardCvc] = useState("");

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    addressLine: "",
    city: "",
    state: "",
    pincode: "",
  });

  const totalAmount = cart.reduce(
    (acc, item) => acc + item.finalPrice * item.quantity,
    0
  );

  const handlePlaceOrder = async (e) => {
    e.preventDefault();

    const cartItems = cart.map((item) => ({
      title: item.title,
      qty: item.quantity,
      image: item.images[0],
      price: item.finalPrice,
      product: item._id,
    }));

    if (paymentMethod === "stripe" || paymentMethod === "upi" || paymentMethod === "qr") {
      // 🔥 PAY VIA STRIPE api (all modes)
      try {
        const payload = {
          orderItems: cartItems,
          shippingAddress: {
            address: formData.addressLine,
            city: formData.city,
            postalCode: formData.pincode,
            country: "India",
          },
          paymentMethod: paymentMethod.toUpperCase(),
          totalPrice: totalAmount,
          ...(paymentMethod === "upi" && { upiId }),
          ...(paymentMethod === "stripe" && {
            card: {
              number: cardNumber.replace(/\s+/g, ""),
              exp_month: Number(cardExpMonth),
              exp_year: Number(cardExpYear),
              cvc: cardCvc,
            },
          }),
        };

        const token = localStorage.getItem("token");
        const api_URL = import.meta.env.VITE_api_URL;
        const { data } = await axios.post(`${api_URL}/orders/pay`,
          payload,
          {
            headers: {
              Authorization: token ? `Bearer ${token}` : "",
            },
          }
        );

        setTrackingId(data.trackingId);
        localStorage.setItem("lastTrackingId", data.trackingId);

        dispatch(clearCart());
        setOrderPlaced(true);
      } catch (error) {
        console.error(error);
        alert("Payment failed: " + (error.response?.data?.message || error.message));
      }
      return;
    }

    // 🔥 COD
    try {
      setLoading(true);

      const orderData = {
        orderItems: cartItems,
        shippingAddress: {
          address: formData.addressLine,
          city: formData.city,
          postalCode: formData.pincode,
          country: "India",
        },
        paymentMethod: paymentMethod.toUpperCase(),
        totalPrice: totalAmount,
      };

      const token = localStorage.getItem("token");
      const api_URL = import.meta.env.VITE_api_URL;
      const { data } = await axios.post(`${api_URL}/orders/pay`,
        orderData,
        {
          headers: {
            Authorization: token ? `Bearer ${token}` : "",
          },
        }
      );

      setTrackingId(data.trackingId);
      localStorage.setItem("lastTrackingId", data.trackingId);

      dispatch(clearCart());
      setOrderPlaced(true);
    } catch (error) {
      console.error(error);
      alert("Order failed: " + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  // ✅ SUCCESS SCREEN WITH TRACKING ID
  if (orderPlaced) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center text-white text-center">
        
        <IoMdCheckmarkCircle className="text-green-500 text-7xl mb-4" />

        <h2 className="text-2xl font-bold mb-2">
          Order Placed Successfully
        </h2>

        <p className="text-lg mt-2">
          Your Tracking ID:
        </p>

        <div className="bg-zinc-800 px-6 py-3 mt-2 text-xl font-bold tracking-widest rounded">
          {trackingId}
        </div>

        <p className="text-sm text-zinc-400 mt-3">
          Save this ID to track your order
        </p>

        <Link
          to="/track-order"
          className="mt-6 bg-red-600 hover:bg-red-700 px-8 py-3 text-sm font-bold uppercase"
        >
          Track Order
        </Link>

        <Link
          to="/"
          className="mt-3 text-zinc-400 underline"
        >
          Go Home
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-[#0e0e0e] min-h-screen text-white pt-24 px-4 pb-10">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10">

        {/* LEFT SECTION */}
        <form onSubmit={handlePlaceOrder} className="lg:col-span-7 space-y-5">

          <h2 className="text-xl font-bold uppercase">
            Shipping Address
          </h2>

          <input
            className="w-full bg-[#161616] p-3"
            placeholder="Full Name"
            required
            onChange={(e) =>
              setFormData({ ...formData, fullName: e.target.value })
            }
          />

          <input
            className="w-full bg-[#161616] p-3"
            placeholder="Email"
            required
            onChange={(e) =>
              setFormData({ ...formData, email: e.target.value })
            }
          />

          <input
            className="w-full bg-[#161616] p-3"
            placeholder="Phone"
            required
            onChange={(e) =>
              setFormData({ ...formData, phone: e.target.value })
            }
          />

          <input
            className="w-full bg-[#161616] p-3"
            placeholder="Address"
            required
            onChange={(e) =>
              setFormData({ ...formData, addressLine: e.target.value })
            }
          />

          <div className="grid grid-cols-3 gap-3">
            <input
              className="bg-[#161616] p-3"
              placeholder="City"
              required
              onChange={(e) =>
                setFormData({ ...formData, city: e.target.value })
              }
            />
            <input
              className="bg-[#161616] p-3"
              placeholder="State"
              required
              onChange={(e) =>
                setFormData({ ...formData, state: e.target.value })
              }
            />
            <input
              className="bg-[#161616] p-3"
              placeholder="Pincode"
              required
              onChange={(e) =>
                setFormData({ ...formData, pincode: e.target.value })
              }
            />
          </div>

          <h2 className="text-xl font-bold pt-4">
            Payment Method
          </h2>

          <select
            className="w-full bg-[#161616] p-3"
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value)}
          >
            <option value="cod">Cash on Delivery</option>
            <option value="stripe">Credit/Debit Card (Stripe)</option>
            <option value="upi">UPI</option>
            <option value="qr">QR Code</option>
          </select>

          {/* 🔥 CONDITIONAL PAYMENT DETAILS */}
          {paymentMethod === "stripe" && (
            <div className="space-y-3">
              <input
                className="w-full bg-[#161616] p-3"
                placeholder="Card number (4242 4242 4242 4242)"
                required
                value={cardNumber}
                onChange={(e) => setCardNumber(e.target.value)}
              />
              <div className="grid grid-cols-3 gap-3">
                <input
                  className="bg-[#161616] p-3"
                  placeholder="Exp month (MM)"
                  required
                  value={cardExpMonth}
                  onChange={(e) => setCardExpMonth(e.target.value)}
                />
                <input
                  className="bg-[#161616] p-3"
                  placeholder="Exp year (YYYY)"
                  required
                  value={cardExpYear}
                  onChange={(e) => setCardExpYear(e.target.value)}
                />
                <input
                  className="bg-[#161616] p-3"
                  placeholder="CVC"
                  required
                  value={cardCvc}
                  onChange={(e) => setCardCvc(e.target.value)}
                />
              </div>
            </div>
          )}

          {paymentMethod === "upi" && (
            <div className="space-y-3">
              <input
                className="w-full bg-[#161616] p-3"
                placeholder="Enter UPI ID (e.g., user@paytm)"
                required
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
              />
            </div>
          )}

          {paymentMethod === "qr" && (
            <div className="bg-[#161616] p-4 rounded text-center">
              <p className="mb-4">Scan this QR code to pay ₹{totalAmount}</p>
              <QRCode
                value={`upi://pay?pa=merchant@upi&pn=X-Beat&am=${totalAmount}&cu=INR`}
                size={200}
                className="mx-auto"
              />
              <p className="text-sm text-zinc-400 mt-2">
                Use any UPI app to scan and pay
              </p>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-4 font-bold ${loading ? 'bg-zinc-600 cursor-not-allowed' : 'bg-red-600 hover:bg-red-700'}`}
          >
            {loading ? 'Placing order…' : `Place Order ₹${totalAmount}`}
          </button>
        </form>

        {/* RIGHT SECTION */}
        <div className="lg:col-span-5 bg-[#161616] p-6">
          <h3 className="font-bold mb-4">Order Summary</h3>

          {cart.length === 0 ? (
            <p>Your cart is empty</p>
          ) : (
            cart.map((item) => (
              <div key={item._id} className="flex justify-between mb-2">
                <p>{item.title} x {item.quantity}</p>
                <p>₹{item.finalPrice * item.quantity}</p>
              </div>
            ))
          )}

          <h2 className="mt-4 font-bold text-red-500">
            Total: ₹{totalAmount}
          </h2>
        </div>
      </div>
    </div>
  );
};

export default PlaceOrder;