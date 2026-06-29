import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { signup, googleAuthUrl } from "../api/Authapi";

function Signup() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [address, setAddress] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      await signup({ name, email, password, address });
      navigate("/login");
    } catch (err) {
      setError(err.response?.data?.message || "Signup failed");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = () => {
    window.location.href = googleAuthUrl;
  };

  return (
    <div className="min-h-screen bg-[#0b0b0b] px-4 py-20 text-white flex items-center justify-center">
      <div className="w-full max-w-md bg-[#161616] border border-zinc-800 rounded-md p-8 shadow-lg">
        <h2 className="text-2xl font-bold mb-4">Signup</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full p-3 rounded bg-[#0f0f0f] border border-zinc-700 outline-none focus:border-red-500"
            required
          />
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full p-3 rounded bg-[#0f0f0f] border border-zinc-700 outline-none focus:border-red-500"
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full p-3 rounded bg-[#0f0f0f] border border-zinc-700 outline-none focus:border-red-500"
            required
          />
          <input
            type="text"
            placeholder="Address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full p-3 rounded bg-[#0f0f0f] border border-zinc-700 outline-none focus:border-red-500"
          />
          {error && <p className="text-sm text-red-400">{error}</p>}
          <button
            type="submit"
            className="w-full py-3 font-bold bg-red-600 rounded hover:bg-red-700 transition"
            disabled={loading}
          >
            {loading ? "Signing up..." : "Sign up"}
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-zinc-400 text-sm">Or continue with</p>
          <button
            type="button"
            onClick={handleGoogleSignIn}
            className="mt-3 w-full py-2 bg-blue-500 hover:bg-blue-600 rounded-md font-semibold"
          >
            Google
          </button>
          <p className="text-zinc-400 text-sm mt-3">
            Already registered?{' '}
            <button
              onClick={() => navigate('/login')}
              className="text-red-500 hover:underline"
            >
              Login
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Signup;