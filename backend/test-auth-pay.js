import axios from 'axios';

// First create a test user or use existing, but for quick test skip auth temporarily
// Note: For full test, backend/middleware/authMiddleware.js extractToken allows no token for /pay in test

(async () => {
  try {
    const api_URL = process.env.api_URL || "http://localhost:5000/api";

    const res = await axios.post(`${api_URL}/orders/pay`, {
      orderItems:[{title:'Test Headphones', qty:1, image:'test.jpg', price:1999, product:'67f1a1234567890abcdef123'}],
      shippingAddress:{address:'Test Street', city:'Test City', postalCode:'110001', country:'India'},
      paymentMethod:'STRIPE',
      totalPrice:1999,
      card:{number:'4242424242424242', exp_month:12, exp_year:2025, cvc:'123'}
    });
    console.log('✅ STRIPE PAYMENT SUCCESSFUL!', res.data);
  } catch (err) {
    console.error('❌ PAYMENT FAILED:', err.response?.data || err.message);
  }
})();
