import { Link, useNavigate, useLocation } from "react-router-dom";

function DashboardLayout({ children }) {
  const navigate = useNavigate();
  const location = useLocation();

  const user = JSON.parse(localStorage.getItem("user"));

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  const navItems = [
    { name: "Dashboard", path: "/dashboard" },
    { name: "Produk", path: "/products" },
    { name: "Vendor / Supplier", path: "/vendors" },
    { name: "Pelanggan", path: "/customers" },
    { name: "Kontrak Kerja", path: "/contracts" },
    { name: "POS / Transaksi", path: "/transactions" },
    { name: "Retur Barang", path: "/return-items" },
  ];

  return (
    <div className="flex min-h-screen bg-[#070708] text-zinc-100 font-sans">
      {/* SIDEBAR */}
      <aside className="w-64 bg-[#0b0b0d] border-r border-zinc-900 p-6 flex flex-col justify-between select-none">
        <div>
          {/* Logo */}
          <div className="mb-10 cursor-pointer flex flex-col items-center leading-none select-none font-luckiest text-kickblue logo-outline" onClick={() => navigate("/")} title="Kembali ke Website">
            <span className="text-2xl tracking-wide">KICKROAST</span>
            <span className="text-[8px] tracking-[0.25em] mt-1 pr-[0.25em] text-kickyellow">PORTAL</span>
          </div>

          {/* Navigation Links */}
          <nav className="flex flex-col gap-2">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.name}
                  to={item.path}
                  className={`px-4 py-3 rounded-xl text-xs font-semibold uppercase tracking-wider transition ${
                    isActive
                      ? "bg-kickblue/10 text-kickblue border border-kickblue/20"
                      : "text-zinc-500 hover:text-white hover:bg-zinc-900/30"
                  }`}
                >
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* User profile footer */}
        <div className="border-t border-zinc-900 pt-6">
          <p className="text-[10px] text-zinc-600 font-semibold uppercase tracking-wider">Masuk Sebagai</p>
          <p className="text-xs font-bold text-white mt-1 truncate">{user?.name || "Kasir"}</p>
          <p className="text-[10px] text-zinc-500 capitalize">{user?.role || "staf"}</p>
        </div>
      </aside>

      {/* CONTENT WRAPPER */}
      <div className="flex-1 flex flex-col">
        {/* NAVBAR */}
        <header className="bg-[#0b0b0d] border-b border-zinc-900 px-8 py-4 flex justify-between items-center">
          <div className="text-zinc-500 text-xs font-medium">
            Sistem Kontrol Portal &bull; <span className="text-zinc-400 font-semibold">{user?.role?.toUpperCase()}</span>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate("/")}
              className="text-zinc-500 hover:text-white text-xs font-semibold uppercase tracking-wider transition border border-zinc-800 hover:border-zinc-700 px-3 py-1.5 rounded-lg"
            >
              Website Kafe
            </button>
            <button
              onClick={logout}
              className="bg-red-950 text-red-400 border border-red-900/40 hover:bg-red-900/30 px-4 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition"
            >
              Keluar
            </button>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <main className="p-8 md:p-10 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}

export default DashboardLayout;