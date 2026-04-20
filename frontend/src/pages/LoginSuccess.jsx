import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";

function LoginSuccess() {
  const navigate = useNavigate();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");
    const userName = params.get("name");
    const userEmail = params.get("email");
    const userId = params.get("_id");

    if (!token) {
      navigate("/login");
      return;
    }

    localStorage.setItem("token", token);

    let user = { _id: userId, name: userName, email: userEmail };

    if (!userName || !userEmail) {
      try {
        const decoded = jwtDecode(token);
        user = { _id: decoded.id, name: decoded.name || "", email: decoded.email || "" };
      } catch (error) {
        console.error(error);
      }
    }

    localStorage.setItem("user", JSON.stringify(user));
    navigate("/");
  }, [navigate]);

  return (
    <div className="min-h-screen bg-[#0b0b0b] text-white flex items-center justify-center">
      <div className="p-8 text-center bg-[#161616] border border-zinc-800 rounded-md">
        <p className="text-lg">Signing you in...</p>
      </div>
    </div>
  );
}

export default LoginSuccess;
