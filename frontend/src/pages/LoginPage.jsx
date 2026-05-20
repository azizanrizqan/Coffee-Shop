import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";


import { useNotification } from "../context/NotificationContext";

function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const { showAlert } = useNotification();

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      showAlert("Silakan masukkan email dan kata sandi.", "error");
      return;
    }

    setLoading(true);
    try {
      const response = await api.post("/login", {
        email,
        password,
      });

      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.user));

      navigate("/dashboard");
    } catch (error) {
      showAlert(error.response?.data?.message || "Masuk gagal. Silakan periksa kembali email dan kata sandi Anda.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-retro-blue bg-grain text-black flex flex-col justify-center items-center font-sans px-4 relative overflow-hidden" style={{ backgroundImage: 'repeating-conic-gradient(from 0deg at 50% 50%, #6EC6FF 0deg 8deg, #5BB0EE 8deg 16deg)' }}>
      {/* Floating Lightning / Star background details */}
      <div className="absolute top-12 right-12 animate-pulse duration-1000 pointer-events-none opacity-20">
        <svg className="w-20 h-20 text-white" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
        </svg>
      </div>



      {/* Back Button */}
      <button
        onClick={() => navigate("/")}
        className="absolute top-6 left-6 text-retro-brown border-2 border-retro-brown bg-retro-cream hover:bg-white px-4 py-2.5 rounded-xl flex items-center gap-2 text-xs font-bold uppercase tracking-wider transition shadow-[4px_4px_0px_#3A2A1F]"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
        </svg>
        KEMBALI KE KAFE
      </button>

      {/* Brand Header */}
      <div className="flex flex-col items-center mb-8 select-none cursor-pointer font-luckiest text-retro-orange logo-outline" onClick={() => navigate("/")}>
        <span className="text-5xl md:text-6xl tracking-wide">KICKROAST</span>
        <span className="text-sm md:text-base tracking-[0.25em] mt-2 pr-[0.25em] text-white">PORTAL KASIR</span>
      </div>

      {/* Login Card */}
      <div className="bg-retro-cream border-4 border-retro-brown p-8 rounded-3xl w-full max-w-md shadow-[12px_12px_0px_#3A2A1F]">
        <h2 className="text-3xl font-luckiest mb-6 text-retro-brown text-center tracking-wide">
          LOGIN
        </h2>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="text-[10px] text-zinc-700 font-bold uppercase tracking-wider block mb-2">
              ALAMAT EMAIL
            </label>
            <input
              type="email"
              placeholder="cashier@kickroast.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full p-3.5 rounded-2xl bg-white border-2 border-retro-brown text-retro-brown text-sm placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-retro-orange transition"
              required
            />
          </div>

          <div>
            <label className="text-[10px] text-zinc-700 font-bold uppercase tracking-wider block mb-2">
              KATA SANDI
            </label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-3.5 rounded-2xl bg-white border-2 border-retro-brown text-retro-brown text-sm placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-retro-orange transition"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-retro-yellow text-retro-brown font-bungee text-xs py-4 rounded-2xl border-2 border-retro-brown hover:bg-yellow-300 transition duration-300 tracking-wider font-bold mt-4 shadow-[4px_4px_0px_#3A2A1F]"
          >
            {loading ? "AUTHENTICATING..." : "SIGN IN"}
          </button>
        </form>

        {/* Info Box */}
        <div className="mt-8 border-t border-dashed border-zinc-300 pt-6 text-center text-xs text-zinc-500">
          <p className="font-semibold text-zinc-700 mb-1">Demo Credentials:</p>
          <p className="font-mono bg-zinc-50 py-1.5 px-2 rounded border border-zinc-200 inline-block mb-1">admin@kickroast.com / password</p>
          <br/>
          <p className="font-mono bg-zinc-50 py-1.5 px-2 rounded border border-zinc-200 inline-block">cashier@kickroast.com / password</p>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;