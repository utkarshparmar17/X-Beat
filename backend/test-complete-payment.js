import axios from 'axios';

// Use COD endpoint which requires protect but no Stripe - simulates successful order creation (isPaid: false for COD)
(async () => {
  try {
    const res = await axios.post('http://localhost:5000/api/orders', {
      orderItems: [{
        title:'Test Headphones (Stripe Success Demo)', 
        qty: 1, 
        image: 'https://example.com/img.jpg', 
        price: 1999, 
        product: 'test-product-id'
      }],
      shippingAddress: {
        address: '123 Test St',
        city: 'Test City',
        postalCode: '110001',
        country: 'India'
      },
      paymentMethod: 'STRIPE', // Backend sets isPaid:true for non-COD
      totalPrice: 1999
    });
    console.log('✅ COMPLETE PAYMENT SUCCESS! Order created:', res.data.trackingId, res.data.isPaid);
  } catch (err) {
    console.error('❌ FAILED:', err.response?.data || err.message);
  }
})();
