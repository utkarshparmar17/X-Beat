import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login, googleAuthUrl } from "../API/AuthAPI";

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const data = await login({ email, password });
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Invalid login credentials");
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
        <h2 className="text-2xl font-bold mb-4">Login</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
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
          {error && <p className="text-sm text-red-400">{error}</p>}
          <button
            type="submit"
            className="w-full py-3 font-bold bg-red-600 rounded hover:bg-red-700 transition"
            disabled={loading}
          >
            {loading ? "Logging in..." : "Login"}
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
            Don’t have an account?{' '}
            <button
              onClick={() => navigate('/signup')}
              className="text-red-500 hover:underline"
            >
              Signup
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;