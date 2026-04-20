import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import FooterPageLayout from '../components/layout/FooterPageLayout';
import { registerAffiliate } from '../API/AffiliateAPI';

const AffiliateSignup = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    website: '',
    socialMedia: '',
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const response = await registerAffiliate(formData);
      setMessage('Affiliate application submitted successfully! Your referral code is: ' + response.affiliate.referralCode);
      setFormData({
        name: '',
        email: '',
        website: '',
        socialMedia: '',
      });
    } catch (error) {
      setMessage(error.response?.data?.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <FooterPageLayout title="Become an Affiliate">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-white mb-4">Join Our Affiliate Program</h2>
          <p className="text-gray-300">
            Start earning commissions by promoting X-Beat products. Fill out the form below to get started.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="bg-[#111] p-8 border border-zinc-800 rounded-lg">
          <div className="mb-6">
            <label htmlFor="name" className="block text-white font-medium mb-2">
              Full Name *
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded text-white placeholder-gray-400 focus:outline-none focus:border-red-500"
              placeholder="Enter your full name"
            />
          </div>

          <div className="mb-6">
            <label htmlFor="email" className="block text-white font-medium mb-2">
              Email Address *
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded text-white placeholder-gray-400 focus:outline-none focus:border-red-500"
              placeholder="Enter your email address"
            />
          </div>

          <div className="mb-6">
            <label htmlFor="website" className="block text-white font-medium mb-2">
              Website/Blog URL
            </label>
            <input
              type="url"
              id="website"
              name="website"
              value={formData.website}
              onChange={handleChange}
              className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded text-white placeholder-gray-400 focus:outline-none focus:border-red-500"
              placeholder="https://yourwebsite.com"
            />
          </div>

          <div className="mb-6">
            <label htmlFor="socialMedia" className="block text-white font-medium mb-2">
              Social Media Links
            </label>
            <input
              type="text"
              id="socialMedia"
              name="socialMedia"
              value={formData.socialMedia}
              onChange={handleChange}
              className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded text-white placeholder-gray-400 focus:outline-none focus:border-red-500"
              placeholder="Twitter, Instagram, YouTube links"
            />
          </div>

          {message && (
            <div className={`mb-6 p-4 rounded ${message.includes('successfully') ? 'bg-green-600' : 'bg-red-600'} text-white`}>
              {message}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-red-600 hover:bg-red-700 disabled:bg-gray-600 text-white font-bold py-3 px-6 rounded uppercase tracking-widest transition-colors"
          >
            {loading ? 'Submitting...' : 'Apply to Become an Affiliate'}
          </button>
        </form>

        <div className="text-center mt-8">
          <Link to="/affiliates" className="text-red-500 hover:text-red-400">
            ← Back to Affiliate Program
          </Link>
        </div>
      </div>
    </FooterPageLayout>
  );
};

export default AffiliateSignup;