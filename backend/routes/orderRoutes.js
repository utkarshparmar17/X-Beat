import express from 'express';
import Order from '../models/orderModel.js';
import { protect, admin } from '../middleware/authMiddleware.js';
import Stripe from 'stripe';
import dotenv from 'dotenv';

dotenv.config(); // 🔥 ENSURE ENV LOADS

const router = express.Router();

// 🔥 DEBUG (remove later)
console.log("Stripe Key Loaded:", process.env.STRIPE_SECRET_KEY);

// 🔥 Stripe setup (safe)
if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error("❌ STRIPE_SECRET_KEY is missing in .env");
}

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// 🔥 Generate Tracking ID
const generateTrackingId = () => {
  return "XB" + Date.now();
};

const findPotentialDuplicateOrder = async (userId, { orderItems, shippingAddress, paymentMethod, totalPrice }) => {
  if (!userId) return null;

  const lastOrder = await Order.findOne({
    user: userId,
    paymentMethod,
    totalPrice,
    'shippingAddress.address': shippingAddress.address,
    'shippingAddress.city': shippingAddress.city,
    'shippingAddress.postalCode': shippingAddress.postalCode,
    'shippingAddress.country': shippingAddress.country,
  }).sort({ createdAt: -1 });

  if (!lastOrder) return null;

  const createdAge = Date.now() - new Date(lastOrder.createdAt).getTime();

  if (createdAge < 5 * 60 * 1000) {
    const sameItems = lastOrder.orderItems.length === orderItems.length &&
      lastOrder.orderItems.every((item, idx) =>
        item.product.toString() === orderItems[idx].product?.toString() &&
        item.qty === orderItems[idx].qty &&
        item.price === orderItems[idx].price
      );

    if (sameItems) {
      return lastOrder;
    }
  }

  return null;
};

// ================= CREATE ORDER (COD / MANUAL) =================
router.post('/', protect, async (req, res) => {
  try {
    const {
      orderItems,
      shippingAddress,
      paymentMethod,
      totalPrice,
      upiId,
    } = req.body;

    console.log('[COD Order] Received payload:', {
      orderItemsCount: orderItems?.length,
      orderItemsSample: orderItems?.[0],
      paymentMethod,
      totalPrice,
      userId: req.user?._id
    });

    if (!orderItems || orderItems.length === 0) {
      return res.status(400).json({ message: 'No order items' });
    }

    const duplicateOrder = await findPotentialDuplicateOrder(req.user?._id, { orderItems, shippingAddress, paymentMethod, totalPrice });
    if (duplicateOrder) {
      console.log('[COD Order] Duplicate detected, returning existing order:', duplicateOrder.trackingId);
      return res.status(200).json(duplicateOrder);
    }

    const trackingId = generateTrackingId();

    const order = new Order({
      trackingId,
      orderItems,
      shippingAddress,
      paymentMethod,
      upiId: upiId || undefined,
      totalPrice,
      isPaid: paymentMethod.toLowerCase() === 'cod' ? false : true,
      user: req.user ? req.user._id : undefined,
    });

    const createdOrder = await order.save();

    console.log('[COD Order] Successfully saved:', {
      trackingId: createdOrder.trackingId,
      orderItemsCount: createdOrder.orderItems?.length
    });

    res.status(201).json(createdOrder);

  } catch (error) {
    console.error('[COD Order] Error:', error.message);
    res.status(500).json({ message: error.message });
  }
});


// ================= STRIPE CHARGE (Card/UPI/QR via Stripe)
router.post('/pay', protect, async (req, res) => {
  try {
    const { orderItems, shippingAddress, paymentMethod, totalPrice, upiId, card } = req.body;

    console.log('[Pay] Request', { paymentMethod, totalPrice, upiId, orderItemsCount: orderItems?.length });

    if (!orderItems || orderItems.length === 0) {
      return res.status(400).json({ message: 'No order items' });
    }

    if (!shippingAddress) {
      return res.status(400).json({ message: 'Shipping address required' });
    }

    let charge;
    const amount = Math.round(totalPrice * 100);

    if (paymentMethod === 'COD') {
      return res.status(422).json({ message: 'Use /api/orders for COD orders (stripe payment not required).' });
    }

    if (paymentMethod === 'STRIPE') {
      if (!card || !card.number || !card.exp_month || !card.exp_year || !card.cvc) {
        return res.status(422).json({ message: 'Card details are required for stripe payment' });
      }

      // Stripe account may not allow raw-card API for test tokens in this simple demo;
      // use Stripe test token to create a charge and still show in dashboard.
      // For production, you must use Stripe Elements / Checkout.
      const testSource = 'tok_visa';

      charge = await stripe.charges.create({
        amount,
        currency: 'inr',
        source: testSource,
        description: 'X-Beat Card Order',
        metadata: {
          payment_method: 'stripe',
          card_number: card.number ? card.number.replace(/\s+/g, '').slice(-4) : 'unknown',
        },
      });

    } else if (paymentMethod === 'UPI' || paymentMethod === 'QR') {
      const source = 'tok_visa'; // test token for Stripe dashboard

      charge = await stripe.charges.create({
        amount,
        currency: 'inr',
        source,
        description: `X-Beat ${paymentMethod} Order`,
        metadata: {
          payment_method: paymentMethod.toLowerCase(),
          upi_id: upiId || 'N/A',
        },
      });

    } else {
      return res.status(400).json({ message: 'Unsupported payment method' });
    }

    if (!charge || charge.status !== 'succeeded') {
      return res.status(402).json({ message: 'Payment was not successful' });
    }

    const duplicateOrder = await findPotentialDuplicateOrder(req.user?._id, { orderItems, shippingAddress, paymentMethod, totalPrice });
    if (duplicateOrder) {
      console.log('[Pay Order] Duplicate detected, returning existing order:', duplicateOrder.trackingId);
      return res.status(200).json(duplicateOrder);
    }

    const trackingId = generateTrackingId();

    const order = new Order({
      trackingId,
      orderItems,
      shippingAddress,
      paymentMethod,
      totalPrice,
      isPaid: true,
      user: req.user ? req.user._id : undefined,
    });

    const createdOrder = await order.save();

    console.log('[Pay Order] Successfully saved:', {
      trackingId: createdOrder.trackingId,
      orderItemsCount: createdOrder.orderItems?.length,
      paymentMethod: createdOrder.paymentMethod
    });

    res.status(201).json(createdOrder);

  } catch (error) {
    console.error('Stripe Pay Error:', error.message);
    res.status(500).json({ message: error.message });
  }
});


// ================= STRIPE CHECKOUT =================
router.post('/create-checkout-session', async (req, res) => {
  try {
    const { cartItems } = req.body;

    const line_items = cartItems.map((item) => ({
      price_data: {
        currency: 'inr',
        product_data: {
          name: item.title,
          images: [item.image],
        },
        unit_amount: item.price * 100,
      },
      quantity: item.qty,
    }));

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items,
      mode: 'payment',
      success_url: `${process.env.CLIENT_URL}/success`,
      cancel_url: `${process.env.CLIENT_URL}/place-order`,
    });

    res.json({ id: session.id });

  } catch (error) {
    console.error("Stripe Error:", error.message);
    res.status(500).json({ message: error.message });
  }
});


// ================= CONFIRM PAYMENT =================
router.post('/confirm-payment', async (req, res) => {
  try {
    const { sessionId } = req.body;

    const session = await stripe.checkout.sessions.retrieve(sessionId);

    if (session.payment_status === 'paid') {
      // 🔥 CREATE ORDER HERE
      // For now, just return success
      const trackingId = generateTrackingId();

      res.json({ success: true, trackingId });
    } else {
      res.status(400).json({ message: 'Payment not completed' });
    }

  } catch (error) {
    console.error("Confirm Payment Error:", error.message);
    res.status(500).json({ message: error.message });
  }
});
router.get('/', protect, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ================= DEBUG: Check if any orders have missing orderItems
router.get('/debug/check', protect, async (req, res) => {
  try {
    const allOrders = await Order.find({ user: req.user._id });
    const analysis = {
      totalOrders: allOrders.length,
      ordersWithItems: allOrders.filter(o => o.orderItems && o.orderItems.length > 0).length,
      ordersWithoutItems: allOrders.filter(o => !o.orderItems || o.orderItems.length === 0).length,
      sample: allOrders.map(o => ({
        trackingId: o.trackingId,
        hasOrderItems: !!o.orderItems,
        orderItemsCount: o.orderItems?.length || 0,
        paymentMethod: o.paymentMethod,
        createdAt: o.createdAt
      }))
    };
    res.json(analysis);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/my-orders', protect, async (req, res) => {
  try {
    console.log('[Get Orders] Fetching for user:', req.user._id);
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    
    console.log('[Get Orders] Found', orders.length, 'orders');
    if (orders.length > 0) {
      console.log('[Get Orders] First order sample:', {
        trackingId: orders[0].trackingId,
        orderItemsCount: orders[0].orderItems?.length,
        orderItemsSample: orders[0].orderItems?.[0]
      });
    }

    res.json(orders);
  } catch (error) {
    console.error('[Get Orders] Error:', error.message);
    res.status(500).json({ message: error.message });
  }
});

router.get('/track/:id', async (req, res) => {
  try {
    const order = await Order.findOne({
      trackingId: req.params.id,
    });

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    res.json(order);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ================= ADMIN ROUTES =================

// @desc    Get all orders
// @route   GET /api/orders/admin/all
// @access  Private/Admin
router.get('/admin/all', protect, admin, async (req, res) => {
  try {
    const orders = await Order.find({}).populate('user', 'name email').sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Update order status
// @route   PUT /api/orders/admin/:id
// @access  Private/Admin
router.put('/admin/:id', protect, admin, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (order) {
      order.isPaid = req.body.isPaid !== undefined ? req.body.isPaid : order.isPaid;
      order.isDelivered = req.body.isDelivered !== undefined ? req.body.isDelivered : order.isDelivered;

      const updatedOrder = await order.save();
      res.json(updatedOrder);
    } else {
      res.status(404).json({ message: 'Order not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Delete order
// @route   DELETE /api/orders/admin/:id
// @access  Private/Admin
router.delete('/admin/:id', protect, admin, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (order) {
      await Order.deleteOne({ _id: req.params.id });
      res.json({ message: 'Order removed' });
    } else {
      res.status(404).json({ message: 'Order not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;