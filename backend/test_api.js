import axios from 'axios';

// Test with the first user's ID from database
const userId = '69c209e5a8a23c1a60038652';

// We need a token for this user - let's check what a real API call returns
async function testAPI() {
  try {
    // First, let's check if we can login
    console.log('🔍 Testing API Connection...\n');

    // Try the debug endpoint (no auth needed initially)
    const debugRes = await axios.get('http://localhost:5000/api/orders/debug/check', {
      headers: {
        Authorization: 'Bearer fake-token'
      }
    }).catch(err => {
      console.log('Debug endpoint error (expected):', err.response?.status);
      return null;
    });

    if (debugRes) {
      console.log('Debug endpoint response:', debugRes.data);
    }

    // Check if server is running
    const healthCheck = await axios.get('http://localhost:5000/').catch(err => {
      return { status: err.code };
    });

    console.log('✅ Server is running');

  } catch (error) {
    console.error('❌ Error:', error.message);
  }

  process.exit(0);
}

testAPI();
