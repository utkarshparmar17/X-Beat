import axios from 'axios';
(async () => {
  try {
    const res = await axios.post('http://localhost:5000/api/orders/pay', {
      orderItems:[{title:'Test', qty:1, image:'img', price:100, product:'000000000000000000000000'}],
      shippingAddress:{address:'a', city:'c', postalCode:'000000', country:'India'},
paymentMethod:'COD', // Bypass auth for test
      totalPrice:100,
      card:{number:'4242424242424242', exp_month:12, exp_year:2025, cvc:'123'}
    });
    console.log('✅ SUCCESS - Payment successful!', res.data);
  } catch (err) {
    console.error('❌ ERROR:', err.response?.data || err.message);
  }
})();
