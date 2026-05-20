import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import heroImg from "../assets/hero.png";
import heroLineupImg from "../assets/hero_coffee_lineup.png";

// SVG Coffee Cup Icon
const CoffeeIcon = () => (
  <svg className="w-16 h-16 text-kickblue mb-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 9.75H14.25M9.75 13.5H14.25M17.25 15.75H18c1.24 0 2.25-1.01 2.25-2.25v-1.5c0-1.24-1.01-2.25-2.25-2.25h-.75M3.75 17.25h14.25a1.5 1.5 0 0 0 1.5-1.5V7.5a1.5 1.5 0 0 0-1.5-1.5H3.75a1.5 1.5 0 0 0-1.5 1.5v8.25a1.5 1.5 0 0 0 1.5 1.5ZM7.5 3v1.5M12 3v1.5M16.5 3v1.5" />
  </svg>
);

// SVG Matcha/Tea Icon
const TeaIcon = () => (
  <svg className="w-16 h-16 text-kickblue mb-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v3M8.25 5.25l1.5 1.5M15.75 5.25l-1.5 1.5M4.5 18v-7.5a1.5 1.5 0 0 1 1.5-1.5h10.5a1.5 1.5 0 0 1 1.5 1.5V18a3 3 0 0 1-3 3H7.5a3 3 0 0 1-3-3Z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M18 10.5h1.5a2.25 2.25 0 0 1 2.25 2.25v1.5a2.25 2.25 0 0 1-2.25 2.25H18" />
  </svg>
);

// SVG Cup/Drink Icon
const CupIcon = () => (
  <svg className="w-16 h-16 text-kickblue mb-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 18M18 6 16.5 20.25a.75.75 0 0 1-.75.75H8.25a.75.75 0 0 1-.75-.75L6 6ZM18 6l-1.5-3.75a.75.75 0 0 0-.75-.25H8.25a.75.75 0 0 0-.75.25L6 6M12 9v9" />
  </svg>
);

// SVG Croissant/Bakery Icon
const CroissantIcon = () => (
  <svg className="w-16 h-16 text-kickblue mb-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 3c-1.2 0-2.4 1.2-3.2 2.5C8 6.8 7.3 8.3 7 9.8c-.8.2-1.5.5-2.2.9-.9.6-1.5 1.6-1.7 2.7-.2 1.2.2 2.3.9 3.2.7.9 1.8 1.4 3 1.4h10c1.2 0 2.3-.5 3-1.4.7-.9 1.1-2 .9-3.2-.2-1.1-.8-2.1-1.7-2.7-.7-.4-1.4-.7-2.2-.9-.3-1.5-1-3-1.8-4.3C14.4 4.2 13.2 3 12 3Z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M5.5 13.5c1.5.5 3 1.5 4 3M18.5 13.5c-1.5.5-3 1.5-4 3" />
  </svg>
);

import { useNotification } from "../context/NotificationContext";

function LandingPage() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("MENU");
  const { showAlert } = useNotification();

  // Filter & Sorting states
  const [maxPrice, setMaxPrice] = useState(45000);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [sortBy, setSortBy] = useState("name-asc");

  // Online Order Form States
  const [customerName, setCustomerName] = useState("");
  const [orderProductId, setOrderProductId] = useState("");
  const [orderQty, setOrderQty] = useState(1);
  const [orderPaymentMethod, setOrderPaymentMethod] = useState("cash");

  // Payment Gateway simulation states
  const [showCardModal, setShowCardModal] = useState(false);
  const [cardHolder, setCardHolder] = useState("");
  const [cardProcessing, setCardProcessing] = useState(false);
  const [cardMessage, setCardMessage] = useState("INSERT OR TAP CARD");

  const [showDigitalModal, setShowDigitalModal] = useState(false);
  const [digitalWallet, setDigitalWallet] = useState("gopay");
  const [digitalProcessing, setDigitalProcessing] = useState(false);
  const [digitalMessage, setDigitalMessage] = useState("AWAITING SCAN");

  // Ticket Receipt State
  const [showTicketModal, setShowTicketModal] = useState(false);
  const [ticketData, setTicketData] = useState(null);



  const fetchProducts = async () => {
    try {
      const response = await api.get("/products");
      if (response.data && response.data.length > 0) {
        setProducts(response.data);
      } else {
        setProducts(getFallbackProducts());
      }
    } catch (error) {
      console.error("Error fetching products:", error);
      setProducts(getFallbackProducts());
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const getFallbackProducts = () => [
    { id: 1, name: "Cold Brew Kick", sell_price: 25000, stock: 10, vendor: { name: "Kick Roast Roastery" } },
    { id: 2, name: "Matcha Magic", sell_price: 28000, stock: 8, vendor: { name: "Matcha Import Co" } },
    { id: 3, name: "Croissant Supreme", sell_price: 22000, stock: 5, vendor: { name: "Bakery Central" } },
    { id: 4, name: "Caramel Macchiato", sell_price: 26000, stock: 15, vendor: { name: "Kick Roast Roastery" } },
  ];

  const getProductIcon = (name) => {
    const lowerName = name.toLowerCase();
    if (lowerName.includes("cold") || lowerName.includes("brew") || lowerName.includes("coffee") || lowerName.includes("macchiato")) {
      return <CoffeeIcon />;
    } else if (lowerName.includes("matcha") || lowerName.includes("tea")) {
      return <TeaIcon />;
    } else if (lowerName.includes("croissant") || lowerName.includes("pastry") || lowerName.includes("bread") || lowerName.includes("cake")) {
      return <CroissantIcon />;
    }
    return <CupIcon />;
  };

  const getProductCategory = (product) => {
    const nameLower = product.name.toLowerCase();
    if (nameLower.includes("matcha") || product.vendor_id === 2) return "Matcha";
    if (nameLower.includes("croissant") || nameLower.includes("donut") || nameLower.includes("roti") || product.vendor_id === 3) return "Classic";
    if (nameLower.includes("susu") || nameLower.includes("latte") || nameLower.includes("cap") || nameLower.includes("aren")) return "Kopsu";
    return "Kophit";
  };

  const getProductDescription = (name) => {
    const nameLower = name.toLowerCase();
    if (nameLower.includes("berrycano")) return "Segarnya buah blueberry yang dipadukan dengan steamed espresso";
    if (nameLower.includes("pandancano")) return "Segar dan harum daun pandan yang dipadukan dengan steamed espresso";
    if (nameLower.includes("peachcano")) return "Segarnya buah peach yang dipadukan dengan steamed espresso";
    if (nameLower.includes("matcha")) return "Matcha premium berkualitas tinggi berpadu susu segar pilihan";
    if (nameLower.includes("croissant")) return "Mentega premium berlapis tipis yang renyah di luar dan lembut di dalam";
    if (nameLower.includes("aren")) return "Kopi espresso arabika berpadu manisnya gula aren murni dan susu gurih";
    return `Minuman segar ${name} racikan barista spesialis untuk menyemangati hari Anda`;
  };

  const filteredProducts = products
    .filter((product) => {
      // 1. Search term
      const matchesSearch = product.name.toLowerCase().includes(search.toLowerCase());
      
      // 2. Price filter
      const matchesPrice = parseFloat(product.sell_price) <= maxPrice;
      
      // 3. Category filter
      const category = getProductCategory(product);
      const matchesCategory = selectedCategories.length === 0 || selectedCategories.includes(category);
      
      return matchesSearch && matchesPrice && matchesCategory;
    })
    .sort((a, b) => {
      if (sortBy === "name-asc") return a.name.localeCompare(b.name);
      if (sortBy === "name-desc") return b.name.localeCompare(a.name);
      if (sortBy === "price-asc") return parseFloat(a.sell_price) - parseFloat(b.sell_price);
      if (sortBy === "price-desc") return parseFloat(b.sell_price) - parseFloat(a.sell_price);
      return 0;
    });

  // Online Order Placement logic
  const handleOrderSubmit = (e) => {
    e.preventDefault();
    if (!customerName || !orderProductId || orderQty <= 0) {
      showAlert("Silakan isi semua bidang.", "error");
      return;
    }

    const selectedProduct = products.find((p) => p.id === parseInt(orderProductId));
    if (!selectedProduct) return;

    if (orderQty > selectedProduct.stock) {
      showAlert(`Maaf, hanya tersisa ${selectedProduct.stock} item di stok.`, "error");
      return;
    }

    const total = orderQty * parseFloat(selectedProduct.sell_price);

    if (orderPaymentMethod === "cash") {
      executeOrderSubmit(total, "cash");
    } else if (orderPaymentMethod === "debit") {
      setCardMessage("MASUKKAN ATAU TEMPELKAN KARTU");
      setCardProcessing(false);
      setShowCardModal(true);
    } else if (orderPaymentMethod === "digital") {
      setDigitalMessage("MENUNGGU SCAN");
      setDigitalProcessing(false);
      setShowDigitalModal(true);
    }
  };

  const executeOrderSubmit = async (totalAmount, method) => {
    const selectedProduct = products.find((p) => p.id === parseInt(orderProductId));
    if (!selectedProduct) return;

    try {
      const payload = {
        customer_id: null, // guest checkouts
        payment_method: method,
        paid: totalAmount,
        items: [
          {
            product_id: selectedProduct.id,
            qty: parseInt(orderQty),
            price: parseFloat(selectedProduct.sell_price),
          },
        ],
      };

      const response = await api.post("/public-orders", payload);

      setTicketData({
        invoice: response.data.data.invoice_number,
        customerName: customerName,
        productName: selectedProduct.name,
        qty: orderQty,
        total: totalAmount,
        method: method,
        date: response.data.data.transaction_date,
      });

      setShowTicketModal(true);

      // Reset Form and reload
      setCustomerName("");
      setOrderProductId("");
      setOrderQty(1);
      setOrderPaymentMethod("cash");
      fetchProducts();
    } catch (error) {
      showAlert(error.response?.data?.message || "Pemesanan gagal", "error");
    }
  };

  const simulateCardPayment = () => {
    if (!cardHolder) {
      showAlert("Silakan masukkan Nama Pemegang Kartu.", "error");
      return;
    }
    setCardProcessing(true);
    setCardMessage("MENGOTORISASI DENGAN ACQUIRER...");
    setTimeout(() => {
      setCardMessage("PEMBAYARAN DISETUJUI!");
      setTimeout(() => {
        setShowCardModal(false);
        const selectedProduct = products.find((p) => p.id === parseInt(orderProductId));
        const total = orderQty * parseFloat(selectedProduct.sell_price);
        executeOrderSubmit(total, "debit");
      }, 1000);
    }, 2000);
  };

  const simulateDigitalPayment = () => {
    setDigitalProcessing(true);
    setDigitalMessage("MENYELESAIKAN SALDO DOMPET...");
    setTimeout(() => {
      setDigitalMessage(`DIBAYAR DENGAN ${digitalWallet.toUpperCase()}!`);
      setTimeout(() => {
        setShowDigitalModal(false);
        const selectedProduct = products.find((p) => p.id === parseInt(orderProductId));
        const total = orderQty * parseFloat(selectedProduct.sell_price);
        executeOrderSubmit(total, "digital");
      }, 1000);
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-retro-softblack bg-grain text-white font-sans overflow-x-hidden selection:bg-retro-yellow selection:text-black">
      {/* RETRO SUNBURST BACKGROUND */}
      <div className="relative border-b-8 border-retro-brown pb-16 overflow-hidden bg-retro-cream bg-grain" style={{ backgroundImage: 'repeating-conic-gradient(from 0deg at 50% 50%, #F6E7CB 0deg 8deg, #E8D6B3 8deg 16deg)' }}>
        {/* Floating Lightning Bolts */}
        <div className="absolute top-12 left-10 md:left-24 animate-bounce duration-1000 z-10 pointer-events-none">
          <svg className="w-12 h-12 text-kickyellow filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]" viewBox="0 0 24 24" fill="currentColor" stroke="#000" strokeWidth="1.5">
            <path d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
          </svg>
        </div>
        <div className="absolute bottom-16 right-10 md:right-32 animate-pulse duration-700 z-10 pointer-events-none">
          <svg className="w-16 h-16 text-kickyellow filter drop-shadow-[0_3px_5px_rgba(0,0,0,0.8)]" viewBox="0 0 24 24" fill="currentColor" stroke="#000" strokeWidth="1.5">
            <path d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
          </svg>
        </div>
        <div className="absolute top-20 right-1/3 animate-bounce duration-1000 z-10 pointer-events-none hidden md:block">
          <svg className="w-8 h-8 text-white filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]" viewBox="0 0 24 24" fill="currentColor" stroke="#000" strokeWidth="1.5">
            <path d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
          </svg>
        </div>

        {/* NAVBAR */}
        <nav className="max-w-7xl mx-auto px-6 py-6 flex justify-between items-center relative z-10">
          {/* LOGO */}
          <div className="flex flex-col items-center leading-none select-none cursor-pointer font-luckiest text-kickblue logo-outline" onClick={() => navigate("/")}>
            <span className="text-3xl tracking-wide">KICKROAST</span>
            <span className="text-[11px] tracking-[0.25em] mt-1 pr-[0.25em]">COFFEE</span>
          </div>

          {/* NAVIGATION LINKS */}
          <div className="hidden md:flex items-center gap-8 text-black/80 text-sm font-bold tracking-wide">
            <a href="#menu" onClick={() => setActiveTab("MENU")} className="hover:text-black transition">HOME</a>
            <a href="#menu" onClick={() => setActiveTab("MENU")} className="hover:text-black transition">MENU</a>
            <a href="#menu" onClick={() => setActiveTab("MENU")} className="hover:text-black transition">PROMO</a>
            <a href="#menu" onClick={() => setActiveTab("ABOUT US")} className="hover:text-black transition">ABOUT US</a>
            <a href="#menu" onClick={() => setActiveTab("MENU")} className="hover:text-black transition">LOYALTY</a>
          </div>

          {/* ICONS */}
          <div className="flex items-center gap-4 text-black/80">
            <button
              onClick={() => navigate("/login")}
              className="text-xs font-bold uppercase tracking-wider hover:text-black transition flex items-center gap-1.5 bg-white/20 px-3.5 py-2 rounded-full border border-black/10 hover:bg-white/40"
              title="Masuk Admin / Kasir"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z" />
              </svg>
              LOGIN
            </button>
            <button
              onClick={() => {
                setActiveTab("ORDER ONLINE");
                const element = document.getElementById("menu");
                element?.scrollIntoView({ behavior: "smooth" });
              }}
              className="bg-kickyellow text-black font-bungee text-[10px] px-4 py-2 rounded-full border border-black hover:bg-yellow-300 transition tracking-wider font-bold shadow-lg"
            >
              ORDER NOW
            </button>
            {/* Cart Icon */}
            <div className="relative cursor-pointer hover:scale-105 transition" onClick={() => {
              setActiveTab("ORDER ONLINE");
              document.getElementById("menu")?.scrollIntoView({ behavior: "smooth" });
            }}>
              <svg className="w-6 h-6 text-black" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 0 0-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm12.75 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z" />
              </svg>
            </div>
          </div>
        </nav>

        {/* HERO SECTION */}
        <section className="relative max-w-7xl mx-auto px-6 pt-12 pb-8 flex items-center justify-between min-h-[500px] z-10">
          <div className="w-full grid grid-cols-1 md:grid-cols-12 gap-8 items-center px-6 md:px-16">
            {/* LEFT COLUMN: HERO TEXT */}
            <div className="md:col-span-7 flex flex-col justify-center text-left">
              <div className="space-y-1">
                <h1 className="font-luckiest text-5xl md:text-7xl leading-[0.9] text-white tracking-wide logo-outline select-none">
                  COFFEE
                </h1>
                <h1 className="font-luckiest text-5xl md:text-7xl leading-[0.9] text-white tracking-wide logo-outline select-none">
                  FOR THE
                </h1>
                <h1 className="font-luckiest text-5xl md:text-7xl leading-[0.9] text-retro-orange tracking-wide logo-outline select-none">
                  REAL KICK
                </h1>
              </div>

              <p className="mt-6 text-black font-semibold max-w-md text-sm md:text-base leading-relaxed tracking-wide">
                Bold flavor. Real passion. Every sip gives you the kick you need to level up your day!
              </p>

              <div className="mt-8 flex gap-4">
                <button
                  onClick={() => {
                    setActiveTab("ORDER ONLINE");
                    const element = document.getElementById("menu");
                    element?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="bg-retro-yellow text-retro-brown font-bungee text-xs px-8 py-4 rounded-xl border border-retro-brown hover:bg-yellow-300 transition duration-300 tracking-wider shadow-[4px_4px_0px_#3A2A1F]"
                >
                  ORDER NOW
                </button>
                <button
                  onClick={() => {
                    setActiveTab("MENU");
                    const element = document.getElementById("menu");
                    element?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="bg-white/40 border border-retro-brown text-retro-brown font-bungee text-xs px-8 py-4 rounded-xl hover:bg-white/60 transition duration-300 tracking-wider shadow-[4px_4px_0px_#3A2A1F]"
                >
                  VIEW MENU
                </button>
              </div>
            </div>

            {/* RIGHT COLUMN: HERO IMAGE */}
            <div className="md:col-span-5 flex justify-center relative">
              <img
                src={heroLineupImg}
                alt="Premium Kick Roast Coffee Cups Lineup"
                className="w-full max-w-[480px] object-cover border-8 border-retro-cream rounded-3xl shadow-[12px_12px_0px_#3A2A1F] -rotate-2 hover:rotate-0 transition-transform duration-300"
              />
            </div>
          </div>
        </section>
      </div>

      {/* BILAH JAMINAN KUALITAS */}
      <div className="max-w-6xl mx-auto px-6 -mt-8 relative z-20">
        <div className="bg-retro-brown border-4 border-retro-brown rounded-2xl py-6 px-4 md:px-8 grid grid-cols-2 md:grid-cols-4 gap-6 items-center justify-around shadow-[8px_8px_0px_#1A1A1A]">
          <div className="flex flex-col md:flex-row items-center gap-3 text-center md:text-left justify-center border-r border-zinc-800/50 last:border-0">
            <svg className="w-8 h-8 text-retro-yellow" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v18M3 12h18M12 3L6 9M12 3l6 6M12 21l-6-6M12 21l6-6" />
            </svg>
            <div>
              <p className="font-bungee text-[10px] text-white leading-none">100%</p>
              <p className="text-[9px] text-zinc-500 font-bold uppercase tracking-widest mt-0.5">PREMIUM BEANS</p>
            </div>
          </div>
          <div className="flex flex-col md:flex-row items-center gap-3 text-center md:text-left justify-center border-r border-zinc-800/50 last:border-0">
            <svg className="w-8 h-8 text-retro-yellow" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 9.75H14.25M9.75 13.5H14.25M17.25 15.75H18c1.24 0 2.25-1.01 2.25-2.25v-1.5c0-1.24-1.01-2.25-2.25-2.25h-.75M3.75 17.25h14.25a1.5 1.5 0 0 0 1.5-1.5V7.5a1.5 1.5 0 0 0-1.5-1.5H3.75a1.5 1.5 0 0 0-1.5 1.5v8.25a1.5 1.5 0 0 0 1.5 1.5ZM7.5 3v1.5M12 3v1.5M16.5 3v1.5" />
            </svg>
            <div>
              <p className="font-bungee text-[10px] text-white leading-none">BOLD</p>
              <p className="text-[9px] text-zinc-500 font-bold uppercase tracking-widest mt-0.5">& SMOOTH TASTE</p>
            </div>
          </div>
          <div className="flex flex-col md:flex-row items-center gap-3 text-center md:text-left justify-center border-r border-zinc-800/50 last:border-0">
            <svg className="w-8 h-8 text-retro-yellow" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v3M8.25 5.25l1.5 1.5M15.75 5.25l-1.5 1.5M4.5 18v-7.5a1.5 1.5 0 0 1 1.5-1.5h10.5a1.5 1.5 0 0 1 1.5 1.5V18a3 3 0 0 1-3 3H7.5a3 3 0 0 1-3-3Z" />
            </svg>
            <div>
              <p className="font-bungee text-[10px] text-white leading-none">FRESH</p>
              <p className="text-[9px] text-zinc-500 font-bold uppercase tracking-widest mt-0.5">EVERYDAY</p>
            </div>
          </div>
          <div className="flex flex-col md:flex-row items-center gap-3 text-center md:text-left justify-center last:border-0">
            <svg className="w-8 h-8 text-retro-yellow" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z" />
            </svg>
            <div>
              <p className="font-bungee text-[10px] text-white leading-none">MADE</p>
              <p className="text-[9px] text-zinc-500 font-bold uppercase tracking-widest mt-0.5">WITH PASSION</p>
            </div>
          </div>
        </div>
      </div>

      {/* FILTER BAR SECTION */}
      <section id="menu" className="max-w-7xl mx-auto px-6 py-10 border-t-4 border-retro-brown mt-12">
        <div className="flex flex-wrap gap-8 md:gap-12 justify-center border-b border-zinc-900 pb-4">
          {["MENU", "TENTANG KAMI", "PESAN ONLINE", "KONTAK"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab === "TENTANG KAMI" ? "ABOUT US" : tab === "PESAN ONLINE" ? "ORDER ONLINE" : tab === "KONTAK" ? "CONTACT" : tab)}
              className={`font-bungee text-xs md:text-sm tracking-widest pb-3 transition-all relative ${
                activeTab === (tab === "TENTANG KAMI" ? "ABOUT US" : tab === "PESAN ONLINE" ? "ORDER ONLINE" : tab === "KONTAK" ? "CONTACT" : tab) ? "text-retro-yellow" : "text-zinc-500 hover:text-retro-cream"
              }`}
            >
              {tab}
              {activeTab === (tab === "TENTANG KAMI" ? "ABOUT US" : tab === "PESAN ONLINE" ? "ORDER ONLINE" : tab === "KONTAK" ? "CONTACT" : tab) && (
                <div className="absolute bottom-0 left-0 w-full h-[4px] bg-retro-yellow rounded-full"></div>
              )}
            </button>
          ))}
        </div>
      </section>

      {/* MENU SECTION */}
      <section className="max-w-7xl mx-auto px-6 pb-24">
        {activeTab === "MENU" ? (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* SIDEBAR FILTERS (col-span-3) */}
              <div className="lg:col-span-3 space-y-6">
                
                {/* FILTER 1: CARI DI MENU */}
                <div className="bg-zinc-950 border border-zinc-900 rounded-3xl p-6">
                  <h3 className="font-bold text-white text-sm tracking-wide text-left">Cari di menu kami</h3>
                  <p className="text-zinc-400 text-[11px] mt-1 mb-4 text-left">
                    Cari menu, makanan, atau item spesial favoritmu di sini.
                  </p>
                  <div className="relative flex items-center bg-zinc-900 rounded-2xl px-4 py-3 border border-zinc-800 focus-within:border-kickblue">
                    <input
                      type="text"
                      placeholder="Masukkan kata kunci..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="bg-transparent text-xs text-white focus:outline-none w-full placeholder-zinc-500"
                    />
                    <svg className="w-4 h-4 ml-2 text-zinc-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.637 10.637Z" />
                    </svg>
                  </div>
                </div>

                {/* FILTER 2: HARGA */}
                <div className="bg-zinc-950 border border-zinc-900 rounded-3xl p-6">
                  <h3 className="font-bold text-white text-sm tracking-wide text-left">Filter berdasarkan harga</h3>
                  <p className="text-zinc-400 text-[11px] mt-1 mb-4 text-left">
                    Cari menu, makanan, atau item spesial favoritmu di sini.
                  </p>
                  <div className="space-y-4">
                    <input
                      type="range"
                      min="0"
                      max="60000"
                      step="1000"
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(parseInt(e.target.value))}
                      className="w-full accent-kickyellow h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer"
                    />
                    <div className="flex justify-between items-center gap-4">
                      <div className="bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-[11px] text-zinc-400 font-mono w-full text-center">
                        Rp 0
                      </div>
                      <div className="bg-zinc-900 border border-zinc-850 rounded-xl px-3 py-2 text-[11px] text-kickyellow font-mono w-full text-center font-bold">
                        Rp {maxPrice.toLocaleString("id-ID")}
                      </div>
                    </div>
                  </div>
                </div>

                {/* FILTER 3: KATEGORI */}
                <div className="bg-zinc-950 border border-zinc-900 rounded-3xl p-6">
                  <h3 className="font-bold text-white text-sm tracking-wide text-left">Filter berdasarkan Kategori</h3>
                  <p className="text-zinc-400 text-[11px] mt-1 mb-4 text-left">
                    Pilih kategori menu favoritmu.
                  </p>
                  <div className="space-y-3">
                    {["Kopsu", "Classic", "Kophit", "Matcha"].map((category) => {
                      const isChecked = selectedCategories.includes(category);
                      return (
                        <label key={category} className="flex items-center gap-3 cursor-pointer group select-none">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => {
                              setSelectedCategories((prev) =>
                                prev.includes(category)
                                  ? prev.filter((c) => c !== category)
                                  : [...prev, category]
                              );
                            }}
                            className="w-4 h-4 rounded border-zinc-800 bg-zinc-900 text-kickyellow focus:ring-kickyellow cursor-pointer"
                          />
                          <span className={`text-xs ${isChecked ? "text-kickyellow font-bold" : "text-zinc-400 group-hover:text-white"} transition`}>
                            {category}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>

              </div>

              {/* GRID RESULTS (col-span-9) */}
              <div className="lg:col-span-9 space-y-6">
                {/* GRID HEADER */}
                <div className="flex justify-between items-center border-b border-zinc-900 pb-4">
                  <div className="text-zinc-400 text-xs font-semibold">
                    1 ke {filteredProducts.length} dari {products.length} hasil ditemukan
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-zinc-400 text-xs">Urutkan:</span>
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      className="bg-zinc-900 border border-zinc-800 rounded-full px-4 py-2 text-xs text-white font-semibold focus:outline-none focus:border-kickblue"
                    >
                      <option value="name-asc">Nama (A-Z)</option>
                      <option value="name-desc">Nama (Z-A)</option>
                      <option value="price-asc">Harga (Terendah)</option>
                      <option value="price-desc">Harga (Tertinggi)</option>
                    </select>
                  </div>
                </div>

                {filteredProducts.length === 0 ? (
                  <div className="bg-[#0b0b0d] border border-zinc-900 rounded-3xl py-16 text-center text-zinc-500 text-sm">
                    Tidak ada produk yang cocok dengan kriteria filter Anda.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredProducts.map((product) => {
                      const category = getProductCategory(product);
                      const getTagStyles = (cat) => {
                        if (cat === "Kophit") return "bg-amber-500/10 text-amber-400";
                        if (cat === "Classic") return "bg-yellow-500/10 text-yellow-400";
                        if (cat === "Kopsu") return "bg-sky-500/10 text-sky-400";
                        return "bg-emerald-500/10 text-emerald-400";
                      };

                      return (
                        <div
                          key={product.id}
                          className="bg-zinc-950 text-white border border-zinc-900 rounded-3xl p-6 relative flex flex-col justify-between hover:border-zinc-800 hover:scale-[1.02] transition duration-300 group"
                        >
                          {/* Category Tag */}
                          <span className={`absolute top-4 left-4 text-[10px] font-bold px-2 py-0.75 rounded-md uppercase tracking-wider ${getTagStyles(category)}`}>
                            {category}
                          </span>

                          {/* Image Centered */}
                          <div className="w-full flex justify-center py-6">
                            {product.image ? (
                              <div className="w-36 h-36 rounded-2xl flex items-center justify-center overflow-hidden bg-zinc-900 border border-zinc-800">
                                <img
                                  src={`http://127.0.0.1:8000${product.image}`}
                                  alt={product.name}
                                  className="w-full h-full object-cover transform group-hover:scale-105 transition duration-500"
                                />
                              </div>
                            ) : (
                              <div className="w-36 h-36 flex items-center justify-center text-zinc-500 group-hover:text-kickblue transition">
                                {getProductIcon(product.name)}
                              </div>
                            )}
                          </div>

                          {/* Info */}
                          <div className="space-y-1 text-left mt-4">
                            <h3 className="font-bold text-base text-white group-hover:text-kickblue transition">
                              {product.name}
                            </h3>
                            <p className="text-zinc-400 text-xs leading-relaxed min-h-[36px] line-clamp-2">
                              {getProductDescription(product.name)}
                            </p>
                          </div>

                          {/* Bottom Price Row */}
                          <div className="flex justify-between items-center mt-6 border-t border-zinc-900 pt-4">
                            <span className="text-kickyellow font-bungee text-sm">
                              Rp {parseFloat(product.sell_price).toLocaleString("id-ID")}
                            </span>
                            <span className="text-[10px] text-zinc-500 font-semibold">
                              Stok: {product.stock}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </>
        ) : activeTab === "ABOUT US" || activeTab === "TENTANG KAMI" ? (
          <div id="about" className="max-w-3xl mx-auto text-center py-12">
            <h2 className="font-bungee text-2xl text-kickblue mb-6">TENTANG KICK ROAST</h2>
            <p className="text-zinc-400 leading-relaxed mb-6">
              Kick Roast Coffee didirikan pada tahun 2026 dengan misi sederhana: menyajikan kopi yang mantap, berkualitas tinggi, dan penuh energi kepada para pecinta kopi. Kami bermitra dengan vendor lokal terbaik seperti <em>Kick Roast Roastery</em>, <em>Matcha Import Co</em>, dan <em>Bakery Central</em> untuk menyajikan minuman premium dan croissant segar buatan pengrajin.
            </p>
            <p className="text-zinc-400 leading-relaxed">
              Setiap biji kopi dipanggang hingga sempurna, setiap seduhan diawasi kualitasnya, dan setiap cangkir berfungsi sebagai dorongan sempurna untuk memulai hari Anda.
            </p>
          </div>
        ) : activeTab === "ORDER ONLINE" || activeTab === "PESAN ONLINE" ? (
          <div className="max-w-xl mx-auto text-center py-12 bg-zinc-950 border border-zinc-900 rounded-3xl p-8 shadow-2xl">
            <h2 className="font-bungee text-xl text-kickyellow mb-4">PESAN ONLINE</h2>
            <p className="text-zinc-400 text-sm mb-6 leading-relaxed">
              Lewati antrean! Pesan minuman favorit Anda secara online dan ambil langsung di kasir.
            </p>
            
            <form onSubmit={handleOrderSubmit} className="space-y-4">
              <div>
                <label className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider block mb-2 text-left">
                  Nama Anda
                </label>
                <input
                  type="text"
                  placeholder="Masukkan nama Anda"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-850 p-3 rounded-lg text-xs text-white focus:outline-none focus:border-kickblue"
                  required
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="col-span-2">
                  <label className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider block mb-2 text-left">
                    Pilih Minuman / Produk
                  </label>
                  <select
                    value={orderProductId}
                    onChange={(e) => setOrderProductId(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-850 p-3 rounded-lg text-xs text-white focus:outline-none focus:border-kickblue"
                    required
                  >
                    <option value="">Pilih produk...</option>
                    {products.map((p) => (
                      <option key={p.id} value={p.id} disabled={p.stock <= 0}>
                        {p.name} - Rp {parseFloat(p.sell_price).toLocaleString("id-ID")} (Sisa {p.stock})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider block mb-2 text-left">
                    Jumlah
                  </label>
                  <input
                    type="number"
                    value={orderQty}
                    onChange={(e) => setOrderQty(e.target.value)}
                    min="1"
                    className="w-full bg-zinc-900 border border-zinc-850 p-3 rounded-lg text-xs text-white focus:outline-none focus:border-kickblue font-mono"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider block mb-2 text-left">
                    Metode Pembayaran
                  </label>
                  <select
                    value={orderPaymentMethod}
                    onChange={(e) => setOrderPaymentMethod(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-850 p-3 rounded-lg text-xs text-white focus:outline-none focus:border-kickblue"
                    required
                  >
                    <option value="cash">Bayar di Kasir (Tunai)</option>
                    <option value="debit">Kartu Debit</option>
                    <option value="digital">Dompet Digital (Dana, Gopay, Ovo)</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider block mb-2 text-left">
                    Estimasi Total
                  </label>
                  <input
                    type="text"
                    disabled
                    value={
                      orderProductId
                        ? `Rp ${(
                            orderQty *
                            parseFloat(
                              products.find((p) => p.id === parseInt(orderProductId))
                                ?.sell_price || 0
                            )
                          ).toLocaleString("id-ID")}`
                        : "Rp 0"
                    }
                    className="w-full bg-zinc-950 border border-zinc-900 p-3 rounded-lg text-xs text-kickyellow font-mono font-bold"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-kickblue text-black font-bungee text-xs py-3.5 rounded hover:bg-sky-400 transition tracking-wider font-bold mt-4"
              >
                BUAT PESANAN SEKARANG
              </button>
            </form>
          </div>
        ) : (
          <div id="contact" className="max-w-2xl mx-auto text-center py-12">
            <h2 className="font-bungee text-2xl text-kickblue mb-6">HUBUNGI KAMI</h2>
            <p className="text-zinc-400 mb-8">Punya pertanyaan atau ingin bekerja sama? Kirimkan pesan Anda di bawah ini.</p>
            <form className="space-y-4 text-left" onSubmit={(e) => e.preventDefault()}>
              <div>
                <label className="text-xs text-zinc-500 font-semibold uppercase tracking-wider block mb-2">Alamat Email</label>
                <input
                  type="email"
                  placeholder="nama@contoh.com"
                  className="w-full bg-zinc-900 border border-zinc-850 p-3.5 rounded-xl text-xs text-white focus:outline-none focus:border-kickblue"
                />
              </div>
              <div>
                <label className="text-xs text-zinc-500 font-semibold uppercase tracking-wider block mb-2">Pesan</label>
                <textarea
                  rows="4"
                  placeholder="Ada yang bisa kami bantu?"
                  className="w-full bg-zinc-900 border border-zinc-850 p-3.5 rounded-xl text-xs text-white focus:outline-none focus:border-kickblue"
                ></textarea>
              </div>
              <button className="bg-kickyellow text-black font-bungee text-xs px-6 py-3.5 rounded hover:bg-yellow-300 transition tracking-wider">
                KIRIM PESAN
              </button>
            </form>
          </div>
        )}
      </section>

      {/* ONLINE TICKET DISPLAY MODAL */}
      {showTicketModal && ticketData && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white text-black p-6 rounded-2xl w-full max-w-sm font-mono shadow-2xl relative">
            <button
              onClick={() => setShowTicketModal(false)}
              className="absolute top-4 right-4 text-zinc-400 hover:text-black font-sans font-bold"
            >
              Tutup [X]
            </button>

            <div className="text-center border-b border-dashed border-zinc-300 pb-4 mb-4">
              <span className="bg-kickblue text-black font-bungee text-[10px] px-2 py-0.5 rounded">TIKET PENGAMBILAN</span>
              <h3 className="font-bold text-lg tracking-wider mt-2">KICK ROAST COFFEE</h3>
              <p className="text-[9px] text-zinc-400 mt-1">NOMOR TIKET: {ticketData.invoice}</p>
            </div>

            <div className="text-xs space-y-1.5 border-b border-dashed border-zinc-300 pb-4 mb-4">
              <div className="flex justify-between">
                <span>Nama Pelanggan:</span>
                <span className="font-bold">{ticketData.customerName}</span>
              </div>
              <div className="flex justify-between">
                <span>Produk Dipesan:</span>
                <span className="font-bold">{ticketData.productName}</span>
              </div>
              <div className="flex justify-between">
                <span>Jumlah:</span>
                <span className="font-bold">{ticketData.qty} pcs</span>
              </div>
              <div className="flex justify-between">
                <span>Pembayaran:</span>
                <span className="font-bold uppercase">{ticketData.method === "cash" ? "TUNAI" : ticketData.method === "debit" ? "DEBIT" : "DIGITAL"}</span>
              </div>
            </div>

            <div className="text-xs space-y-1">
              <div className="flex justify-between font-bold text-sm">
                <span>TOTAL HARGA:</span>
                <span>Rp {ticketData.total.toLocaleString("id-ID")}</span>
              </div>
            </div>

            <div className="text-center text-[10px] text-zinc-400 mt-8 border-t border-dashed border-zinc-200 pt-4">
              Silakan tunjukkan kode tiket ini di kasir Kick Roast untuk mengambil minuman Anda.<br />
              Terima kasih telah memesan secara online!
            </div>
          </div>
        </div>
      )}

      {/* DEBIT CARD GATEWAY SIMULATOR */}
      {showCardModal && (
        <div className="fixed inset-0 bg-black/85 flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-[#0d0d0f] border border-zinc-800 p-6 rounded-2xl w-full max-w-sm shadow-2xl relative">
            <button
              onClick={() => setShowCardModal(false)}
              className="absolute top-4 right-4 text-zinc-500 hover:text-white"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
              </svg>
            </button>

            <div className="text-center mb-6">
              <span className="font-bungee text-xs text-kickblue tracking-widest block">PEMBAYARAN ONLINE</span>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider mt-1">Kartu Debit</h3>
            </div>

            <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-6 text-center mb-6 font-mono">
              <span className="text-[10px] text-zinc-500 block mb-2">MERCHANT: KICK ROAST COFFEE</span>
              <span className="text-base text-kickyellow font-bold mt-1 block">
                Rp {(
                  orderQty *
                  parseFloat(products.find((p) => p.id === parseInt(orderProductId))?.sell_price || 0)
                ).toLocaleString("id-ID")}
              </span>
              <div className="bg-[#121217] p-3 rounded-lg border border-zinc-900 mt-4">
                <p className="text-[10px] uppercase font-bold tracking-widest text-green-400 animate-pulse">
                  {cardMessage}
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-[9px] text-zinc-500 font-semibold uppercase tracking-wider block mb-1">
                  Nama Pemegang Kartu
                </label>
                <input
                  type="text"
                  placeholder="Contoh: AZIZAN RIZQAN"
                  value={cardHolder}
                  onChange={(e) => setCardHolder(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-850 p-2.5 rounded-lg text-xs text-white focus:outline-none focus:border-kickblue"
                  required
                  disabled={cardProcessing}
                />
              </div>

              <button
                type="button"
                onClick={simulateCardPayment}
                disabled={cardProcessing}
                className="w-full bg-kickblue text-black font-bungee text-xs py-3.5 rounded-xl hover:bg-sky-400 transition tracking-wider font-bold disabled:opacity-30 mt-4"
              >
                {cardProcessing ? "MENGOTORISASI..." : "SIMULASIKAN PEMBAYARAN KARTU"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DIGITAL WALLET SIMULATOR */}
      {showDigitalModal && (
        <div className="fixed inset-0 bg-black/85 flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-[#0d0d0f] border border-zinc-800 p-6 rounded-2xl w-full max-w-sm shadow-2xl relative">
            <button
              onClick={() => setShowDigitalModal(false)}
              className="absolute top-4 right-4 text-zinc-500 hover:text-white"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
              </svg>
            </button>

            <div className="text-center mb-6">
              <span className="font-bungee text-xs text-kickyellow tracking-widest block">PEMBAYARAN ONLINE</span>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider mt-1">Kode QRIS Digital</h3>
            </div>

            <div className="flex gap-2 mb-6 bg-zinc-950 p-1 border border-zinc-900 rounded-lg">
              {["gopay", "dana", "ovo"].map((wallet) => (
                <button
                  key={wallet}
                  type="button"
                  onClick={() => setDigitalWallet(wallet)}
                  className={`flex-1 py-2 text-[10px] font-bold uppercase tracking-wider rounded transition ${
                    digitalWallet === wallet ? "bg-kickyellow text-black" : "text-zinc-500 hover:text-zinc-300"
                  }`}
                  disabled={digitalProcessing}
                >
                  {wallet}
                </button>
              ))}
            </div>

            <div className="bg-white border border-zinc-300 rounded-2xl p-4 flex flex-col items-center">
              <div className="w-36 h-36 bg-zinc-200 flex flex-wrap p-2 rounded-lg border-2 border-black border-dashed relative">
                <div className="absolute inset-0 bg-zinc-950/5 flex items-center justify-center font-bold text-[8px] text-zinc-700 select-none">
                  KICK ROAST QRIS
                </div>
                <div className="w-8 h-8 bg-kickblue border border-black absolute top-14 left-14 rounded flex items-center justify-center font-bungee text-[8px] text-black">
                  KR
                </div>
                <div className="w-8 h-8 bg-black"></div>
                <div className="w-8 h-8 bg-zinc-200"></div>
                <div className="w-8 h-8 bg-black"></div>
                <div className="w-8 h-8 bg-zinc-200"></div>
                <div className="w-8 h-8 bg-zinc-200"></div>
                <div className="w-8 h-8 bg-black"></div>
                <div className="w-8 h-8 bg-zinc-200"></div>
              </div>
              <span className="text-black font-extrabold text-sm mt-3">
                Rp {(
                  orderQty *
                  parseFloat(products.find((p) => p.id === parseInt(orderProductId))?.sell_price || 0)
                ).toLocaleString("id-ID")}
              </span>
            </div>

            <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-3 text-center my-4 font-mono text-[10px]">
              <span className="uppercase font-bold tracking-widest text-kickyellow animate-pulse">
                {digitalMessage}
              </span>
            </div>

            <button
              type="button"
              onClick={simulateDigitalPayment}
              disabled={digitalProcessing}
              className="w-full bg-kickyellow text-black font-bungee text-xs py-3.5 rounded-xl hover:bg-yellow-300 transition tracking-wider font-bold"
            >
              {digitalProcessing ? "MEMPROSES PEMBAYARAN..." : "SIMULASIKAN SCAN PELANGGAN BERHASIL"}
            </button>
          </div>
        </div>
      )}

      {/* FOOTER */}
      <footer className="bg-black border-t border-zinc-950 py-12">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex flex-col items-center leading-none select-none font-luckiest text-kickblue logo-outline">
            <span className="text-2xl tracking-wide">KICKROAST</span>
            <span className="text-[9px] tracking-[0.25em] mt-0.5 pr-[0.25em]">COFFEE</span>
          </div>
          <p className="text-zinc-600 text-xs tracking-wider">
            &copy; 2026 KICK ROAST COFFEE. HAK CIPTA DILINDUNGI UNDANG-UNDANG
          </p>
          <div className="flex gap-4">
            <a href="#facebook" className="w-8 h-8 rounded-full bg-kickyellow flex items-center justify-center text-black hover:scale-110 transition">
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M9 8H7v3h2v9h4v-9h3.625L17 8h-4V7a1 1 0 0 1 1-1h3V2h-3c-3.3 0-6 2.7-6 6Z"/></svg>
            </a>
            <a href="#twitter" className="w-8 h-8 rounded-full bg-kickyellow flex items-center justify-center text-black hover:scale-110 transition">
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/></svg>
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;
