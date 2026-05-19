import { useState } from "react";

import { useNavigate } from "react-router-dom";

import api from "../api/axios";

function LoginPage() {

  const navigate = useNavigate();

  const [email, setEmail] = useState("");

  const [password, setPassword] = useState("");

  const handleLogin = async () => {

    try {

      const response = await api.post(
        "/login",
        {
          email,
          password
        }
      );

      localStorage.setItem(
        "token",
        response.data.token
      );

      localStorage.setItem(
        "user",
        JSON.stringify(
          response.data.user
        )
      );

      alert("Login berhasil");

      navigate("/dashboard");

    } catch (error) {

      alert(
        error.response.data.message
      );
    }
  };

  return (

    <div className="min-h-screen bg-gray-900 flex items-center justify-center">

      <div className="bg-gray-800 p-8 rounded-xl w-96">

        <h1 className="text-3xl text-white font-bold mb-6 text-center">
          Login POS
        </h1>

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) =>
            setEmail(e.target.value)
          }
          className="w-full p-3 rounded-lg mb-4 bg-gray-700 text-white"
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) =>
            setPassword(e.target.value)
          }
          className="w-full p-3 rounded-lg mb-4 bg-gray-700 text-white"
        />

        <button
          onClick={handleLogin}
          className="w-full bg-green-500 hover:bg-green-600 p-3 rounded-lg text-white font-bold"
        >
          Login
        </button>

      </div>

    </div>
  );
}

export default LoginPage;