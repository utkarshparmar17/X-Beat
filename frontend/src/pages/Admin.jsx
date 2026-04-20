import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  getAllProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  getAllOrders,
  updateOrder,
  deleteOrder,
  getAllUsers,
  updateUser,
  deleteUser,
  getAllAffiliates,
  updateAffiliate,
  deleteAffiliate,
  getAnalytics
} from '../API/AdminAPI';

const Admin = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [analytics, setAnalytics] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [affiliates, setAffiliates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    checkAdminAccess();
    loadData();
  }, [activeTab]);

  const checkAdminAccess = () => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (!user.isAdmin) {
      navigate('/');
      return;
    }
  };

  const loadData = async () => {
    setLoading(true);
    try {
      switch (activeTab) {
        case 'dashboard':
          const analyticsData = await getAnalytics();
          setAnalytics(analyticsData);
          break;
        case 'products':
          const productsData = await getAllProducts();
          setProducts(productsData);
          break;
        case 'orders':
          const ordersData = await getAllOrders();
          setOrders(ordersData);
          break;
        case 'users':
          const usersData = await getAllUsers();
          setUsers(usersData);
          break;
        case 'affiliates':
          const affiliatesData = await getAllAffiliates();
          setAffiliates(affiliatesData);
          break;
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleProductSubmit = async (productData) => {
    try {
      if (editingProduct) {
        await updateProduct(editingProduct._id, productData);
      } else {
        await createProduct(productData);
      }
      setShowProductModal(false);
      setEditingProduct(null);
      loadData();
    } catch (error) {
      console.error('Error saving product:', error);
    }
  };

  const handleDeleteProduct = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await deleteProduct(id);
        loadData();
      } catch (error) {
        console.error('Error deleting product:', error);
      }
    }
  };

  const handleOrderUpdate = async (id, updates) => {
    try {
      await updateOrder(id, updates);
      loadData();
    } catch (error) {
      console.error('Error updating order:', error);
    }
  };

  const handleUserUpdate = async (id, updates) => {
    try {
      await updateUser(id, updates);
      loadData();
    } catch (error) {
      console.error('Error updating user:', error);
    }
  };

  const handleAffiliateUpdate = async (id, updates) => {
    try {
      await updateAffiliate(id, updates);
      loadData();
    } catch (error) {
      console.error('Error updating affiliate:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <div className="bg-zinc-900 p-4 border-b border-zinc-800">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold text-red-500">X-Beat Admin Panel</h1>
          <Link to="/" className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded">
            Back to Site
          </Link>
        </div>
      </div>

      {/* Navigation */}
      <div className="bg-zinc-900 border-b border-zinc-800">
        <div className="flex space-x-4 p-4">
          {['dashboard', 'products', 'orders', 'users', 'affiliates'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded capitalize ${
                activeTab === tab
                  ? 'bg-red-600 text-white'
                  : 'bg-zinc-800 text-gray-300 hover:bg-zinc-700'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        {activeTab === 'dashboard' && analytics && (
          <div className="space-y-6">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-zinc-900 p-6 rounded-lg border border-zinc-800">
                <h3 className="text-lg font-semibold text-red-500">Total Orders</h3>
                <p className="text-3xl font-bold">{analytics.summary.orders.total}</p>
                <p className="text-sm text-gray-400">Today: {analytics.summary.orders.today}</p>
              </div>
              <div className="bg-zinc-900 p-6 rounded-lg border border-zinc-800">
                <h3 className="text-lg font-semibold text-red-500">Total Revenue</h3>
                <p className="text-3xl font-bold">₹{analytics.summary.revenue.total.toLocaleString()}</p>
                <p className="text-sm text-gray-400">Today: ₹{analytics.summary.revenue.today.toLocaleString()}</p>
              </div>
              <div className="bg-zinc-900 p-6 rounded-lg border border-zinc-800">
                <h3 className="text-lg font-semibold text-red-500">Total Users</h3>
                <p className="text-3xl font-bold">{analytics.summary.users.total}</p>
                <p className="text-sm text-gray-400">Today: {analytics.summary.users.today}</p>
              </div>
              <div className="bg-zinc-900 p-6 rounded-lg border border-zinc-800">
                <h3 className="text-lg font-semibold text-red-500">Total Products</h3>
                <p className="text-3xl font-bold">{analytics.summary.products.total}</p>
              </div>
            </div>

            {/* Recent Orders */}
            <div className="bg-zinc-900 p-6 rounded-lg border border-zinc-800">
              <h3 className="text-xl font-bold mb-4">Recent Orders</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-zinc-800">
                      <th className="text-left p-2">Tracking ID</th>
                      <th className="text-left p-2">Customer</th>
                      <th className="text-left p-2">Total</th>
                      <th className="text-left p-2">Status</th>
                      <th className="text-left p-2">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {analytics.recentOrders.slice(0, 5).map((order) => (
                      <tr key={order._id} className="border-b border-zinc-800">
                        <td className="p-2">{order.trackingId}</td>
                        <td className="p-2">{order.user?.name || 'N/A'}</td>
                        <td className="p-2">₹{order.totalPrice}</td>
                        <td className="p-2">
                          <span className={`px-2 py-1 rounded text-xs ${
                            order.isPaid ? 'bg-green-600' : 'bg-red-600'
                          }`}>
                            {order.isPaid ? 'Paid' : 'Unpaid'}
                          </span>
                        </td>
                        <td className="p-2">{new Date(order.createdAt).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'products' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">Products Management</h2>
              <button
                onClick={() => setShowProductModal(true)}
                className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded"
              >
                Add Product
              </button>
            </div>

            <div className="bg-zinc-900 rounded-lg border border-zinc-800 overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-zinc-800">
                    <th className="text-left p-4">Title</th>
                    <th className="text-left p-4">Brand</th>
                    <th className="text-left p-4">Category</th>
                    <th className="text-left p-4">Price</th>
                    <th className="text-left p-4">Stock</th>
                    <th className="text-left p-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => (
                    <tr key={product._id} className="border-b border-zinc-800">
                      <td className="p-4">{product.title}</td>
                      <td className="p-4">{product.brand}</td>
                      <td className="p-4">{product.category}</td>
                      <td className="p-4">₹{product.finalPrice}</td>
                      <td className="p-4">{product.quantity}</td>
                      <td className="p-4 space-x-2">
                        <button
                          onClick={() => {
                            setEditingProduct(product);
                            setShowProductModal(true);
                          }}
                          className="bg-blue-600 hover:bg-blue-700 px-3 py-1 rounded text-xs"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(product._id)}
                          className="bg-red-600 hover:bg-red-700 px-3 py-1 rounded text-xs"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold">Orders Management</h2>

            <div className="bg-zinc-900 rounded-lg border border-zinc-800 overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-zinc-800">
                    <th className="text-left p-4">Tracking ID</th>
                    <th className="text-left p-4">Customer</th>
                    <th className="text-left p-4">Total</th>
                    <th className="text-left p-4">Payment</th>
                    <th className="text-left p-4">Delivery</th>
                    <th className="text-left p-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order._id} className="border-b border-zinc-800">
                      <td className="p-4">{order.trackingId}</td>
                      <td className="p-4">{order.user?.name || 'N/A'}</td>
                      <td className="p-4">₹{order.totalPrice}</td>
                      <td className="p-4">
                        <select
                          value={order.isPaid ? 'paid' : 'unpaid'}
                          onChange={(e) => handleOrderUpdate(order._id, { isPaid: e.target.value === 'paid' })}
                          className="bg-zinc-800 border border-zinc-700 rounded px-2 py-1"
                        >
                          <option value="paid">Paid</option>
                          <option value="unpaid">Unpaid</option>
                        </select>
                      </td>
                      <td className="p-4">
                        <select
                          value={order.isDelivered ? 'delivered' : 'pending'}
                          onChange={(e) => handleOrderUpdate(order._id, { isDelivered: e.target.value === 'delivered' })}
                          className="bg-zinc-800 border border-zinc-700 rounded px-2 py-1"
                        >
                          <option value="delivered">Delivered</option>
                          <option value="pending">Pending</option>
                        </select>
                      </td>
                      <td className="p-4">
                        <button
                          onClick={() => {
                            if (window.confirm('Are you sure you want to delete this order?')) {
                              deleteOrder(order._id).then(() => loadData());
                            }
                          }}
                          className="bg-red-600 hover:bg-red-700 px-3 py-1 rounded text-xs"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'users' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold">Users Management</h2>

            <div className="bg-zinc-900 rounded-lg border border-zinc-800 overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-zinc-800">
                    <th className="text-left p-4">Name</th>
                    <th className="text-left p-4">Email</th>
                    <th className="text-left p-4">Admin</th>
                    <th className="text-left p-4">Joined</th>
                    <th className="text-left p-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user._id} className="border-b border-zinc-800">
                      <td className="p-4">{user.name}</td>
                      <td className="p-4">{user.email}</td>
                      <td className="p-4">
                        <input
                          type="checkbox"
                          checked={user.isAdmin}
                          onChange={(e) => handleUserUpdate(user._id, { isAdmin: e.target.checked })}
                          className="rounded"
                        />
                      </td>
                      <td className="p-4">{new Date(user.createdAt).toLocaleDateString()}</td>
                      <td className="p-4">
                        <button
                          onClick={() => {
                            if (window.confirm('Are you sure you want to delete this user?')) {
                              deleteUser(user._id).then(() => loadData());
                            }
                          }}
                          className="bg-red-600 hover:bg-red-700 px-3 py-1 rounded text-xs"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'affiliates' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold">Affiliates Management</h2>

            <div className="bg-zinc-900 rounded-lg border border-zinc-800 overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-zinc-800">
                    <th className="text-left p-4">Name</th>
                    <th className="text-left p-4">Email</th>
                    <th className="text-left p-4">Status</th>
                    <th className="text-left p-4">Referrals</th>
                    <th className="text-left p-4">Earnings</th>
                    <th className="text-left p-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {affiliates.map((affiliate) => (
                    <tr key={affiliate._id} className="border-b border-zinc-800">
                      <td className="p-4">{affiliate.name}</td>
                      <td className="p-4">{affiliate.email}</td>
                      <td className="p-4">
                        <select
                          value={affiliate.status}
                          onChange={(e) => handleAffiliateUpdate(affiliate._id, { status: e.target.value })}
                          className="bg-zinc-800 border border-zinc-700 rounded px-2 py-1"
                        >
                          <option value="pending">Pending</option>
                          <option value="approved">Approved</option>
                          <option value="rejected">Rejected</option>
                        </select>
                      </td>
                      <td className="p-4">{affiliate.totalReferrals}</td>
                      <td className="p-4">₹{affiliate.totalEarnings}</td>
                      <td className="p-4">
                        <button
                          onClick={() => {
                            if (window.confirm('Are you sure you want to delete this affiliate?')) {
                              deleteAffiliate(affiliate._id).then(() => loadData());
                            }
                          }}
                          className="bg-red-600 hover:bg-red-700 px-3 py-1 rounded text-xs"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Product Modal */}
      {showProductModal && (
        <ProductModal
          product={editingProduct}
          onClose={() => {
            setShowProductModal(false);
            setEditingProduct(null);
          }}
          onSubmit={handleProductSubmit}
        />
      )}
    </div>
  );
};

// Product Modal Component
const ProductModal = ({ product, onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    title: product?.title || '',
    brand: product?.brand || '',
    category: product?.category || '',
    finalPrice: product?.finalPrice || '',
    originalPrice: product?.originalPrice || '',
    quantity: product?.quantity || 1,
    info: product?.info || '',
    tag: product?.tag || '',
    tagline: product?.tagline || '',
    heroImage: product?.heroImage || '',
    images: product?.images || [],
    type: product?.type || '',
    connectivity: product?.connectivity || '',
    ratings: product?.ratings || 0,
    rateCount: product?.rateCount || 0,
    path: product?.path || '',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'finalPrice' || name === 'originalPrice' || name === 'quantity' || name === 'ratings' || name === 'rateCount'
        ? Number(value)
        : value
    }));
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-zinc-900 p-6 rounded-lg border border-zinc-800 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <h3 className="text-xl font-bold mb-4">{product ? 'Edit Product' : 'Add Product'}</h3>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Title</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded text-white"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Brand</label>
              <input
                type="text"
                name="brand"
                value={formData.brand}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Category</label>
              <input
                type="text"
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded text-white"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Type</label>
              <input
                type="text"
                name="type"
                value={formData.type}
                onChange={handleChange}
                className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Final Price</label>
              <input
                type="number"
                name="finalPrice"
                value={formData.finalPrice}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded text-white"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Original Price</label>
              <input
                type="number"
                name="originalPrice"
                value={formData.originalPrice}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded text-white"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Quantity</label>
              <input
                type="number"
                name="quantity"
                value={formData.quantity}
                onChange={handleChange}
                className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Info</label>
            <textarea
              name="info"
              value={formData.info}
              onChange={handleChange}
              rows={3}
              className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded text-white"
            />
          </div>

          <div className="flex justify-end space-x-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-gray-600 hover:bg-gray-700 rounded"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded"
            >
              {product ? 'Update' : 'Create'} Product
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Admin;