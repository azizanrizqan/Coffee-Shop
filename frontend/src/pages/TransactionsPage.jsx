import { useEffect, useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import api from "../api/axios";
import { useNotification } from "../context/NotificationContext";

function TransactionsPage() {
  const [activeTab, setActiveTab] = useState("pos"); // "pos" or "history"
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const { showAlert } = useNotification();

  // POS State
  const [cart, setCart] = useState([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [paidAmount, setPaidAmount] = useState("");
  const [orderNotes, setOrderNotes] = useState("");

  // Category State
  const [selectedCategory, setSelectedCategory] = useState("ALL");

  // Promo Code State
  const [promoCodeInput, setPromoCodeInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState(null); // { code, discountAmount, type }

  // Customization Modal State
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [customizingProduct, setCustomizingProduct] = useState(null);
  const [customOptions, setCustomOptions] = useState({
    size: "M", // "S", "M", "L"
    ice: "Normal", // "Normal", "Less", "Light", "No Ice"
    sugar: "50%", // "100%", "75%", "50%", "25%", "0%"
    toppings: [] // ["Extra Shot", "Hazelnut Syrup"]
  });
  const [customQty, setCustomQty] = useState(1);

  // Checkout Wizard State
  const [checkoutStep, setCheckoutStep] = useState(0); // 0 = POS grid, 1 = Delivery Form, 2 = Payment Selection & Simulation
  const [deliveryInfo, setDeliveryInfo] = useState({
    fullName: "",
    phone: "",
    address: "Take Away (Kafe)",
    details: "",
    method: "Take Away" // "Take Away" or "Delivery"
  });

  // Simulated Payment Gateways Modals / Statuses
  const [cardDetails, setCardDetails] = useState({ holder: "", pin: "••••" });
  const [cardProcessing, setCardProcessing] = useState(false);
  const [cardMessage, setCardMessage] = useState("INSERT OR TAP CARD NOW");

  const [digitalWallet, setDigitalWallet] = useState("gopay"); // "gopay", "dana", "ovo"
  const [digitalProcessing, setDigitalProcessing] = useState(false);
  const [digitalMessage, setDigitalMessage] = useState("AWAITING QR SCAN...");

  // Invoice Receipt Modal State
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [receiptData, setReceiptData] = useState(null);

  // Load Initial Data
  const loadData = async () => {
    setLoading(true);
    try {
      const prodRes = await api.get("/products");
      setProducts(prodRes.data);
      const custRes = await api.get("/customers");
      setCustomers(custRes.data);

      // Select default walk-in customer if exists
      const walkIn = custRes.data.find(c => c.name.toLowerCase().includes("walk-in"));
      if (walkIn) setSelectedCustomerId(walkIn.id);
      else if (custRes.data.length > 0) setSelectedCustomerId(custRes.data[0].id);

      const transRes = await api.get("/transactions");
      setTransactions(transRes.data);
    } catch (error) {
      console.error("Error loading POS data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Pre-fill delivery details when customer ID changes
  useEffect(() => {
    if (selectedCustomerId) {
      const cust = customers.find(c => c.id === parseInt(selectedCustomerId));
      if (cust) {
        setDeliveryInfo(prev => ({
          ...prev,
          fullName: cust.name || "",
          phone: cust.phone || "",
          address: prev.method === "Take Away" ? "Take Away (Kafe)" : cust.address || ""
        }));
      }
    }
  }, [selectedCustomerId, customers]);

  // Open customization modal
  const openCustomization = (product) => {
    if (product.stock <= 0) {
      showAlert("Stok produk habis!", "error");
      return;
    }
    setCustomizingProduct(product);
    setCustomOptions({
      size: "M",
      ice: "Normal",
      sugar: "50%",
      toppings: []
    });
    setCustomQty(1);
    setShowCustomizeModal(true);
  };

  // Add customized product to cart
  const addCustomizedToCart = () => {
    if (!customizingProduct) return;

    // Calculate item price adjustments
    const basePrice = parseFloat(customizingProduct.sell_price);
    let sizeAdjustment = 0;
    if (customOptions.size === "S") sizeAdjustment = -2000;
    if (customOptions.size === "L") sizeAdjustment = 4000;

    let toppingAdjustment = 0;
    if (customOptions.toppings.includes("Extra Shot")) toppingAdjustment += 5000;
    if (customOptions.toppings.includes("Hazelnut Syrup")) toppingAdjustment += 4000;

    const finalPrice = basePrice + sizeAdjustment + toppingAdjustment;
    const cartItemId = `${customizingProduct.id}_${customOptions.size}_${customOptions.ice}_${customOptions.sugar}_${customOptions.toppings.join("-")}`;

    // Check stock limit
    if (customQty > customizingProduct.stock) {
      showAlert(`Hanya tersedia ${customizingProduct.stock} item di stok.`, "error");
      return;
    }

    const existingIndex = cart.findIndex((item) => item.cart_item_id === cartItemId);
    if (existingIndex !== -1) {
      const newQty = cart[existingIndex].qty + customQty;
      if (newQty > customizingProduct.stock) {
        showAlert(`Tidak dapat menambahkan. Melebihi batas stok (${customizingProduct.stock}).`, "error");
        return;
      }
      const updatedCart = [...cart];
      updatedCart[existingIndex].qty = newQty;
      setCart(updatedCart);
    } else {
      setCart([...cart, {
        cart_item_id: cartItemId,
        product_id: customizingProduct.id,
        name: customizingProduct.name,
        qty: customQty,
        price: finalPrice,
        stock: customizingProduct.stock,
        image: customizingProduct.image,
        customization: { ...customOptions }
      }]);
    }

    setShowCustomizeModal(false);
    showAlert("Item ditambahkan ke keranjang!", "success");
  };

  const updateCartQty = (cartItemId, newQty) => {
    const item = cart.find(i => i.cart_item_id === cartItemId);
    if (!item) return;

    if (newQty <= 0) {
      setCart(cart.filter((item) => item.cart_item_id !== cartItemId));
      return;
    }

    if (newQty > item.stock) {
      showAlert(`Hanya tersedia ${item.stock} item di stok.`, "error");
      return;
    }

    setCart(cart.map((item) =>
      item.cart_item_id === cartItemId ? { ...item, qty: newQty } : item
    ));
  };

  const removeFromCart = (cartItemId) => {
    setCart(cart.filter((item) => item.cart_item_id !== cartItemId));
  };

  // Calculations
  const calculateSubtotal = () => {
    return cart.reduce((total, item) => total + item.qty * item.price, 0);
  };

  const getPromoDiscount = () => {
    if (!appliedPromo) return 0;
    const subtotal = calculateSubtotal();
    if (appliedPromo.type === "fixed") {
      return Math.min(subtotal, appliedPromo.amount);
    } else if (appliedPromo.type === "percentage") {
      const disc = (subtotal * appliedPromo.amount) / 100;
      return Math.min(disc, appliedPromo.cap || 25000);
    }
    return 0;
  };

  const calculateTotal = () => {
    return Math.max(0, calculateSubtotal() - getPromoDiscount());
  };

  // Voucher Code Apply
  const applyPromoCode = (e) => {
    e.preventDefault();
    const code = promoCodeInput.trim().toUpperCase();
    if (!code) return;

    if (code === "DISKON10") {
      setAppliedPromo({ code, amount: 10000, type: "fixed" });
      showAlert("Voucher Rp 10.000 berhasil diterapkan!", "success");
    } else if (code === "KICK20") {
      setAppliedPromo({ code, amount: 20, type: "percentage", cap: 25000 });
      showAlert("Voucher 20% berhasil diterapkan!", "success");
    } else if (code === "FREESHOT") {
      setAppliedPromo({ code, amount: 5000, type: "fixed" });
      showAlert("Voucher Rp 5.000 berhasil diterapkan!", "success");
    } else {
      showAlert("Kode voucher tidak valid!", "error");
    }
    setPromoCodeInput("");
  };

  const removePromo = () => {
    setAppliedPromo(null);
    showAlert("Voucher dihapus.", "info");
  };

  // Triggers API store
  const executeApiCheckout = async (actualPaid) => {
    try {
      const subtotal = calculateSubtotal();
      const discount = getPromoDiscount();
      const finalTotal = calculateTotal();

      // Distribute discount proportionally across items so backend total matches finalTotal exactly!
      let remainingDiscount = discount;
      const finalItems = cart.map((item) => {
        const itemTotal = item.price * item.qty;
        let deductedAmount = 0;
        if (remainingDiscount > 0) {
          deductedAmount = Math.min(itemTotal, remainingDiscount);
          remainingDiscount -= deductedAmount;
        }
        const newPrice = (itemTotal - deductedAmount) / item.qty;
        return {
          product_id: item.product_id,
          qty: item.qty,
          price: Number(newPrice.toFixed(2))
        };
      });

      const payload = {
        customer_id: selectedCustomerId ? parseInt(selectedCustomerId) : null,
        payment_method: paymentMethod,
        paid: actualPaid,
        items: finalItems
      };

      const response = await api.post("/transactions", payload);
      setReceiptData(response.data.data);
      setShowReceiptModal(true);

      // Reset cart and reload
      setCart([]);
      setPaidAmount("");
      setAppliedPromo(null);
      setCheckoutStep(0);
      setOrderNotes("");
      loadData();
      showAlert("Transaksi berhasil diselesaikan!", "success");
    } catch (error) {
      showAlert(error.response?.data?.message || "Checkout gagal", "error");
    }
  };

  const handleCheckoutSubmit = async (e) => {
    if (e) e.preventDefault();
    const total = calculateTotal();
    if (cart.length === 0) {
      showAlert("Keranjang belanja kosong!", "error");
      return;
    }

    if (paymentMethod === "cash") {
      const paidVal = parseFloat(paidAmount) || 0;
      if (paidVal < total) {
        showAlert(`Pembayaran tunai kurang! Harus minimal Rp ${total.toLocaleString("id-ID")}`, "error");
        return;
      }
      await executeApiCheckout(paidVal);
    } else if (paymentMethod === "debit") {
      setCardMessage("INSERT OR TAP CARD NOW");
      setCardProcessing(false);
    } else if (paymentMethod === "digital") {
      setDigitalMessage("AWAITING QR SCAN...");
      setDigitalProcessing(false);
    }
  };

  // Card Terminal Simulator Execution
  const simulateCardPayment = () => {
    if (!cardDetails.holder) {
      showAlert("Masukkan Nama Pemegang Kartu untuk simulasi.", "error");
      return;
    }
    setCardProcessing(true);
    setCardMessage("CONNECTING TO BANK ACQUIRER...");
    
    setTimeout(() => {
      setCardMessage("AUTHORIZING TRANSACTION...");
      
      setTimeout(async () => {
        setCardMessage("TRANSACTION SUCCESSFUL!");
        setTimeout(async () => {
          await executeApiCheckout(calculateTotal());
        }, 80000000000000000000); // Prevent auto-firing if user is testing, wait: let's use standard shorter delay
      }, 1000);
    }, 1000);
  };

  // Helper trigger card payment
  const completeCardPaymentDirect = async () => {
    setCardProcessing(true);
    setCardMessage("PROCESSING...");
    setTimeout(async () => {
      await executeApiCheckout(calculateTotal());
    }, 1000);
  };

  // Digital Wallet QR Simulator Execution
  const simulateDigitalPayment = () => {
    setDigitalProcessing(true);
    setDigitalMessage("VERIFYING INCOMING PAYMENT...");

    setTimeout(() => {
      setDigitalMessage(`PAYMENT RECEIVED VIA ${digitalWallet.toUpperCase()}!`);
      setTimeout(async () => {
        await executeApiCheckout(calculateTotal());
      }, 1000);
    }, 1200);
  };

  // Semantic Categories Mapping
  const filteredProducts = products.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
    if (!matchesSearch) return false;
    
    if (selectedCategory === "ALL") return true;
    const nameLower = p.name.toLowerCase();
    
    if (selectedCategory === "BLACK COFFEE") {
      return nameLower.includes("americano") || nameLower.includes("black") || nameLower.includes("espresso") || nameLower.includes("kopi hitam") || nameLower.includes("ristretto");
    }
    if (selectedCategory === "MILK COFFEE") {
      return nameLower.includes("latte") || nameLower.includes("capucino") || nameLower.includes("cappuccino") || nameLower.includes("mocha") || nameLower.includes("milk") || nameLower.includes("susu") || nameLower.includes("macchiato");
    }
    if (selectedCategory === "COLD BREW") {
      return nameLower.includes("cold brew") || nameLower.includes("coldbrew") || nameLower.includes("brew") || nameLower.includes("iced") || nameLower.includes("ice");
    }
    if (selectedCategory === "PASTRY") {
      return nameLower.includes("croissant") || nameLower.includes("donut") || nameLower.includes("donat") || nameLower.includes("pastry") || nameLower.includes("roti") || nameLower.includes("cake") || nameLower.includes("kue");
    }
    if (selectedCategory === "MERCH") {
      return nameLower.includes("mug") || nameLower.includes("tumbler") || nameLower.includes("kaos") || nameLower.includes("tshirt") || nameLower.includes("baju") || nameLower.includes("topi");
    }
    return true;
  });

  return (
    <DashboardLayout>
      {/* Tabs Header */}
      <div className="flex justify-between items-center mb-8 border-b border-zinc-900 pb-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Transaksi POS</h1>
          <p className="text-zinc-500 text-sm mt-1">Sistem pencatatan mesin kasir & riwayat penjualan</p>
        </div>

        <div className="flex bg-[#0b0b0d] p-1 border border-zinc-800 rounded-lg">
          <button
            onClick={() => { setActiveTab("pos"); setCheckoutStep(0); }}
            className={`px-4 py-2 rounded-md font-semibold text-xs tracking-wider transition ${
              activeTab === "pos" ? "bg-kickblue text-black" : "text-zinc-400 hover:text-white"
            }`}
          >
            KASIR (POS)
          </button>
          <button
            onClick={() => setActiveTab("history")}
            className={`px-4 py-2 rounded-md font-semibold text-xs tracking-wider transition ${
              activeTab === "history" ? "bg-kickblue text-black" : "text-zinc-400 hover:text-white"
            }`}
          >
            RIWAYAT
          </button>
        </div>
      </div>

      {activeTab === "pos" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT AREA: PRODUCTS OR CHECKOUT WIZARD (8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            
            {checkoutStep === 0 ? (
              /* PRODUCT GRID AND FILTERS */
              <>
                {/* Search and Category Tabs */}
                <div className="flex flex-col gap-4">
                  <div className="relative flex bg-zinc-950 rounded-xl px-4 py-3 border border-zinc-900 focus-within:border-kickblue transition">
                    <svg className="w-4 h-4 mr-3 text-zinc-500 self-center shrink-0" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.637 10.637Z" />
                    </svg>
                    <input
                      type="text"
                      placeholder="Cari menu kopi, minuman, atau makanan..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="bg-transparent text-sm text-white focus:outline-none w-full placeholder:text-zinc-600 font-medium"
                    />
                  </div>

                  {/* Categories Row */}
                  <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-thin scrollbar-thumb-zinc-900">
                    {["ALL", "BLACK COFFEE", "MILK COFFEE", "COLD BREW", "PASTRY", "MERCH"].map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSelectedCategory(cat)}
                        className={`px-4 py-2 border-2 border-black font-luckiest text-xs uppercase tracking-wider rounded-xl transition shadow-[3px_3px_0px_#000] active:translate-y-0.5 active:shadow-[1px_1px_0px_#000] shrink-0 ${
                          selectedCategory === cat 
                            ? "bg-kickblue text-black" 
                            : "bg-[#0b0b0d] text-zinc-400 hover:text-white"
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Product Grid */}
                <div className="flex justify-between items-center border-t border-zinc-900 pt-4">
                  <h3 className="text-sm font-bold text-zinc-500 uppercase tracking-widest">
                    DAFTAR PRODUK ({filteredProducts.length})
                  </h3>
                </div>

                {loading ? (
                  <div className="text-zinc-500 py-16 text-center">
                    <div className="w-10 h-10 border-4 border-zinc-900 border-t-kickblue rounded-full animate-spin mx-auto mb-3"></div>
                    <span>Memuat produk...</span>
                  </div>
                ) : filteredProducts.length === 0 ? (
                  <div className="text-zinc-500 py-16 text-center border border-dashed border-zinc-900 rounded-2xl">
                    <p className="text-sm">Produk tidak ditemukan</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-5">
                    {filteredProducts.map((product) => (
                      <div
                        key={product.id}
                        onClick={() => openCustomization(product)}
                        className={`bg-[#0b0b0d] border border-zinc-900 rounded-2xl p-4 cursor-pointer hover:border-kickblue hover:scale-[1.01] transition-all duration-300 flex flex-col justify-between group shadow-lg ${
                          product.stock <= 0 ? "opacity-40 pointer-events-none select-none" : ""
                        }`}
                      >
                        <div>
                          {product.image ? (
                            <div className="w-full h-28 rounded-xl overflow-hidden border border-zinc-900 bg-zinc-950 mb-3 relative">
                              <img
                                src={`http://127.0.0.1:8000${product.image}`}
                                alt={product.name}
                                className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                              />
                            </div>
                          ) : (
                            <div className="w-full h-28 rounded-xl border border-dashed border-zinc-900 bg-zinc-950/20 mb-3 flex items-center justify-center text-[10px] text-zinc-700 font-bold uppercase tracking-wider">
                              No Image
                            </div>
                          )}
                          <div className="flex justify-between items-start gap-2">
                            <span className="font-bold text-white tracking-wide block leading-tight group-hover:text-kickblue transition truncate">
                              {product.name}
                            </span>
                            <span className={`text-[9px] px-1.5 py-0.5 rounded font-black shrink-0 ${
                              product.stock > 10 ? "bg-zinc-950 text-zinc-500" : "bg-red-950 text-red-400"
                            }`}>
                              Sisa {product.stock}
                            </span>
                          </div>
                          <span className="text-zinc-500 text-[10px] uppercase font-bold tracking-wider mt-1 block">
                            {product.vendor?.name || "KICK ROAST SUPPLIER"}
                          </span>
                        </div>

                        <div className="mt-5 flex justify-between items-center border-t border-zinc-900/40 pt-3">
                          <span className="text-kickyellow font-bold text-sm font-mono">
                            Rp {parseFloat(product.sell_price).toLocaleString("id-ID")}
                          </span>
                          <span className="w-7 h-7 bg-zinc-950 border border-zinc-900 text-kickblue rounded-lg flex items-center justify-center group-hover:bg-kickblue group-hover:text-black group-hover:border-black transition">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                            </svg>
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            ) : checkoutStep === 1 ? (
              /* WIZARD STEP 1: DELIVERY INFO */
              <div className="bg-[#0b0b0d] border border-zinc-900 rounded-3xl p-6 shadow-xl space-y-6">
                <div>
                  <span className="text-xs font-bold text-kickblue uppercase tracking-widest font-mono">LANGKAH 1 DARI 2</span>
                  <h2 className="text-2xl font-bold text-white tracking-tight mt-1">Informasi Pesanan & Pelanggan</h2>
                </div>

                <div className="space-y-4">
                  {/* Delivery vs Take Away Select */}
                  <div className="grid grid-cols-2 gap-4">
                    <button
                      type="button"
                      onClick={() => setDeliveryInfo({ ...deliveryInfo, method: "Take Away", address: "Take Away (Kafe)" })}
                      className={`py-3.5 border-2 border-black font-luckiest text-xs rounded-2xl transition shadow-[3px_3px_0px_#000] active:translate-y-0.5 active:shadow-[1px_1px_0px_#000] ${
                        deliveryInfo.method === "Take Away" ? "bg-kickblue text-black" : "bg-zinc-950 text-zinc-500 hover:text-white"
                      }`}
                    >
                      DINE IN / TAKE AWAY
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeliveryInfo({ ...deliveryInfo, method: "Delivery" })}
                      className={`py-3.5 border-2 border-black font-luckiest text-xs rounded-2xl transition shadow-[3px_3px_0px_#000] active:translate-y-0.5 active:shadow-[1px_1px_0px_#000] ${
                        deliveryInfo.method === "Delivery" ? "bg-kickyellow text-black" : "bg-zinc-950 text-zinc-500 hover:text-white"
                      }`}
                    >
                      DELIVERY ORDER
                    </button>
                  </div>

                  {/* Customer pre-fill dropdown */}
                  <div>
                    <label className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider block mb-2">
                      Hubungkan Ke Database Pelanggan (Opsional)
                    </label>
                    <select
                      value={selectedCustomerId}
                      onChange={(e) => setSelectedCustomerId(e.target.value)}
                      className="w-full bg-zinc-950 border border-zinc-900 p-3.5 rounded-2xl text-xs text-white focus:outline-none focus:border-kickblue"
                    >
                      <option value="" disabled>Pilih Pelanggan</option>
                      {customers.map((c) => (
                        <option key={c.id} value={c.id}>{c.name} ({c.phone})</option>
                      ))}
                    </select>
                  </div>

                  {/* Contact Info */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider block mb-2">
                        Nama Lengkap Pelanggan
                      </label>
                      <input
                        type="text"
                        placeholder="Contoh: Azizan Rizqan"
                        value={deliveryInfo.fullName}
                        onChange={(e) => setDeliveryInfo({ ...deliveryInfo, fullName: e.target.value })}
                        className="w-full bg-zinc-950 border border-zinc-900 p-3.5 rounded-2xl text-xs text-white focus:outline-none focus:border-kickblue"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider block mb-2">
                        Nomor Handphone
                      </label>
                      <input
                        type="text"
                        placeholder="Contoh: 08123456789"
                        value={deliveryInfo.phone}
                        onChange={(e) => setDeliveryInfo({ ...deliveryInfo, phone: e.target.value })}
                        className="w-full bg-zinc-950 border border-zinc-900 p-3.5 rounded-2xl text-xs text-white focus:outline-none focus:border-kickblue"
                      />
                    </div>
                  </div>

                  {/* Address (only for delivery) */}
                  {deliveryInfo.method === "Delivery" && (
                    <div>
                      <label className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider block mb-2">
                        Alamat Pengiriman
                      </label>
                      <textarea
                        rows="2"
                        placeholder="Tulis alamat lengkap rumah atau kantor..."
                        value={deliveryInfo.address}
                        onChange={(e) => setDeliveryInfo({ ...deliveryInfo, address: e.target.value })}
                        className="w-full bg-zinc-950 border border-zinc-900 p-3.5 rounded-2xl text-xs text-white focus:outline-none focus:border-kickblue"
                      />
                    </div>
                  )}

                  {/* Order Notes / Kitchen instructions */}
                  <div>
                    <label className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider block mb-2">
                      Catatan Dapur / Pesanan (Opsional)
                    </label>
                    <input
                      type="text"
                      placeholder="Contoh: Kopi yang satu jangan terlalu manis ya..."
                      value={orderNotes}
                      onChange={(e) => setOrderNotes(e.target.value)}
                      className="w-full bg-zinc-950 border border-zinc-900 p-3.5 rounded-2xl text-xs text-white focus:outline-none focus:border-kickblue"
                    />
                  </div>
                </div>

                <div className="flex gap-4 border-t border-zinc-900/60 pt-6">
                  <button
                    type="button"
                    onClick={() => setCheckoutStep(0)}
                    className="flex-1 bg-zinc-950 border border-zinc-800 text-zinc-400 hover:text-white font-bungee text-xs py-4 rounded-2xl transition"
                  >
                    KEMBALI KE POS
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!deliveryInfo.fullName || !deliveryInfo.phone) {
                        showAlert("Masukkan nama dan telepon pelanggan terlebih dahulu.", "error");
                        return;
                      }
                      setCheckoutStep(2);
                    }}
                    className="flex-1 bg-kickblue text-black font-bungee text-xs py-4 rounded-2xl border-2 border-black hover:bg-sky-400 transition shadow-[4px_4px_0px_#000] font-bold"
                  >
                    LANJUT PEMBAYARAN
                  </button>
                </div>
              </div>
            ) : (
              /* WIZARD STEP 2: PAYMENT SELECTION & SIMULATOR */
              <div className="bg-[#0b0b0d] border border-zinc-900 rounded-3xl p-6 shadow-xl space-y-6">
                <div>
                  <span className="text-xs font-bold text-kickyellow uppercase tracking-widest font-mono">LANGKAH 2 DARI 2</span>
                  <h2 className="text-2xl font-bold text-white tracking-tight mt-1">Pilih Metode Pembayaran</h2>
                </div>

                {/* Method selector buttons */}
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { id: "cash", label: "CASH / TUNAI" },
                    { id: "debit", label: "DEBIT / EDC" },
                    { id: "digital", label: "QRIS DIGITAL" }
                  ].map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setPaymentMethod(m.id)}
                      className={`py-3 px-1 border-2 border-black font-luckiest text-[10px] rounded-2xl transition shadow-[3px_3px_0px_#000] active:translate-y-0.5 active:shadow-[1px_1px_0px_#000] text-center ${
                        paymentMethod === m.id ? "bg-kickyellow text-black" : "bg-zinc-950 text-zinc-500 hover:text-white"
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>

                {/* Dynamic Payment Details & Simulator */}
                <div className="border-t border-zinc-900 pt-6">
                  {paymentMethod === "cash" && (
                    <div className="space-y-4">
                      <div>
                        <label className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider block mb-2">
                          Jumlah Uang Tunai Diterima (Rp)
                        </label>
                        <input
                          type="number"
                          placeholder="Masukkan nominal tunai, contoh: 50000"
                          value={paidAmount}
                          onChange={(e) => setPaidAmount(e.target.value)}
                          className="w-full bg-zinc-950 border border-zinc-900 p-3.5 rounded-2xl text-xs text-white focus:outline-none focus:border-kickblue font-mono font-bold text-lg"
                        />
                      </div>

                      {/* Quick cash shortcut buttons */}
                      <div className="grid grid-cols-4 gap-2">
                        {[
                          calculateTotal(),
                          10000, 20000, 50000, 100000
                        ].map((amt, idx) => {
                          const roundedVal = Math.ceil(amt);
                          if (roundedVal <= 0) return null;
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => setPaidAmount(roundedVal.toString())}
                              className="py-2 border border-zinc-800 bg-zinc-950 hover:bg-zinc-900 rounded-xl text-[10px] font-mono font-bold text-zinc-400"
                            >
                              {idx === 0 ? "PAS" : `Rp ${roundedVal.toLocaleString("id-ID")}`}
                            </button>
                          );
                        })}
                      </div>

                      {/* Change calculation */}
                      <div className="bg-zinc-950 p-4 rounded-2xl border border-zinc-900 space-y-2 mt-4">
                        <div className="flex justify-between text-xs text-zinc-500">
                          <span>Subtotal Belanja</span>
                          <span>Rp {calculateSubtotal().toLocaleString("id-ID")}</span>
                        </div>
                        {getPromoDiscount() > 0 && (
                          <div className="flex justify-between text-xs text-red-500">
                            <span>Voucher Potongan</span>
                            <span>- Rp {getPromoDiscount().toLocaleString("id-ID")}</span>
                          </div>
                        )}
                        <div className="flex justify-between text-xs text-zinc-500">
                          <span>Total Tagihan</span>
                          <span>Rp {calculateTotal().toLocaleString("id-ID")}</span>
                        </div>
                        <div className="flex justify-between text-xs text-zinc-500">
                          <span>Uang Diterima</span>
                          <span>Rp {(parseFloat(paidAmount) || 0).toLocaleString("id-ID")}</span>
                        </div>
                        <div className="flex justify-between border-t border-zinc-900 pt-3 text-sm font-bold text-white">
                          <span>Kembalian</span>
                          <span className={((parseFloat(paidAmount) || 0) - calculateTotal() < 0) ? "text-red-400 animate-pulse" : "text-green-400"}>
                            Rp {Math.max(0, (parseFloat(paidAmount) || 0) - calculateTotal()).toLocaleString("id-ID")}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleCheckoutSubmit()}
                        disabled={cart.length === 0 || (parseFloat(paidAmount) || 0) < calculateTotal()}
                        className="w-full bg-kickblue text-black font-bungee text-xs py-4 rounded-2xl border-2 border-black hover:bg-sky-400 transition duration-300 tracking-wider font-bold shadow-[4px_4px_0px_#000] disabled:opacity-30 disabled:pointer-events-none"
                      >
                        SIMPAN & CETAK STRUK
                      </button>
                    </div>
                  )}

                  {paymentMethod === "debit" && (
                    <div className="space-y-4">
                      {/* Simulated EDC Screen */}
                      <div className="bg-zinc-950 border border-zinc-900 rounded-2xl p-6 text-center font-mono border-l-4 border-l-kickblue">
                        <span className="text-[10px] text-zinc-500 block mb-2">MERCHANT: KICK ROAST COFFEE</span>
                        <span className="text-xs text-zinc-400 block">TOTAL TAGIHAN:</span>
                        <span className="text-xl text-kickyellow font-bold mt-1 block">Rp {calculateTotal().toLocaleString("id-ID")}</span>
                        
                        {/* Animated terminal message */}
                        <div className="bg-zinc-900 p-3 rounded-lg border border-zinc-800 mt-4">
                          <p className={`text-[10px] uppercase font-bold tracking-widest ${
                            cardProcessing ? "text-kickblue animate-pulse" : "text-green-400"
                          }`}>
                            {cardMessage}
                          </p>
                        </div>
                      </div>

                      {/* Input card credentials */}
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-[9px] text-zinc-500 font-bold uppercase tracking-wider block mb-1">
                            Nama Pemegang Kartu
                          </label>
                          <input
                            type="text"
                            placeholder="Contoh: AZIZAN RIZQAN"
                            value={cardDetails.holder}
                            onChange={(e) => setCardDetails({ ...cardDetails, holder: e.target.value })}
                            className="w-full bg-zinc-950 border border-zinc-900 p-3 rounded-xl text-xs text-white focus:outline-none focus:border-kickblue"
                            disabled={cardProcessing}
                          />
                        </div>
                        <div>
                          <label className="text-[9px] text-zinc-500 font-bold uppercase tracking-wider block mb-1">
                            PIN / Otorisasi
                          </label>
                          <input
                            type="password"
                            value={cardDetails.pin}
                            onChange={(e) => setCardDetails({ ...cardDetails, pin: e.target.value })}
                            className="w-full bg-zinc-950 border border-zinc-900 p-3 rounded-xl text-xs text-white focus:outline-none focus:border-kickblue font-mono"
                            disabled={cardProcessing}
                          />
                        </div>
                      </div>

                      <div className="flex gap-4">
                        <button
                          type="button"
                          onClick={simulateCardPayment}
                          disabled={cardProcessing}
                          className="flex-1 bg-zinc-900 hover:bg-zinc-850 text-zinc-300 font-bungee text-[10px] py-4 rounded-2xl border border-zinc-800 transition tracking-wider disabled:opacity-30"
                        >
                          {cardProcessing ? "MEMPROSES..." : "SIMULASIKAN EDC"}
                        </button>
                        <button
                          type="button"
                          onClick={completeCardPaymentDirect}
                          disabled={cardProcessing}
                          className="flex-1 bg-kickblue text-black font-bungee text-xs py-4 rounded-2xl border-2 border-black hover:bg-sky-400 transition tracking-wider font-bold shadow-[4px_4px_0px_#000]"
                        >
                          BAYAR LANGSUNG
                        </button>
                      </div>
                    </div>
                  )}

                  {paymentMethod === "digital" && (
                    <div className="space-y-4">
                      {/* Wallet Selection Tabs */}
                      <div className="flex gap-2 bg-zinc-950 p-1 border border-zinc-900 rounded-xl">
                        {["gopay", "dana", "ovo"].map((wallet) => (
                          <button
                            key={wallet}
                            type="button"
                            onClick={() => setDigitalWallet(wallet)}
                            className={`flex-1 py-2 text-[10px] font-bold uppercase tracking-wider rounded-lg transition ${
                              digitalWallet === wallet ? "bg-kickyellow text-black" : "text-zinc-500 hover:text-zinc-300"
                            }`}
                            disabled={digitalProcessing}
                          >
                            {wallet}
                          </button>
                        ))}
                      </div>

                      {/* QR Mock Display */}
                      <div className="bg-white border-2 border-black rounded-3xl p-4 flex flex-col items-center max-w-[240px] mx-auto shadow-md">
                        {/* Simulated QR block code */}
                        <div className="w-36 h-36 bg-zinc-100 flex flex-wrap p-2 rounded-xl border-2 border-black border-dashed relative">
                          <div className="absolute inset-0 bg-zinc-950/5 flex items-center justify-center font-bold text-[8px] text-zinc-700 select-none">
                            KICK ROAST QRIS
                          </div>
                          <div className="w-8 h-8 bg-kickblue border border-black absolute top-14 left-14 rounded flex items-center justify-center font-bungee text-[8px] text-black">
                            KR
                          </div>
                          {/* Simulated random QR squares */}
                          <div className="w-8 h-8 bg-black"></div>
                          <div className="w-8 h-8 bg-zinc-100"></div>
                          <div className="w-8 h-8 bg-black"></div>
                          <div className="w-8 h-8 bg-zinc-100"></div>
                          <div className="w-8 h-8 bg-zinc-100"></div>
                          <div className="w-8 h-8 bg-black"></div>
                          <div className="w-8 h-8 bg-zinc-100"></div>
                          <div className="w-8 h-8 bg-zinc-100"></div>
                          <div className="w-8 h-8 bg-black"></div>
                        </div>
                        <span className="text-[8px] text-zinc-400 mt-2 font-mono uppercase tracking-widest">
                          ID: KR-928402
                        </span>
                        <span className="text-black font-extrabold text-sm mt-1">
                          Rp {calculateTotal().toLocaleString("id-ID")}
                        </span>
                      </div>

                      {/* Simulated QR status panel */}
                      <div className="bg-zinc-950 border border-zinc-900 rounded-2xl p-4 text-center font-mono text-[10px] text-zinc-400">
                        STATUS: <span className={digitalProcessing ? "text-kickblue animate-pulse" : "text-kickyellow font-bold"}>{digitalMessage}</span>
                      </div>

                      <div className="flex gap-4">
                        <button
                          type="button"
                          onClick={simulateDigitalPayment}
                          disabled={digitalProcessing}
                          className="flex-1 bg-zinc-900 hover:bg-zinc-850 text-zinc-300 font-bungee text-[10px] py-4 rounded-2xl border border-zinc-850 transition tracking-wider disabled:opacity-30"
                        >
                          {digitalProcessing ? "MEMVERIFIKASI..." : "SIMULASI SCAN QRIS"}
                        </button>
                        <button
                          type="button"
                          onClick={() => executeApiCheckout(calculateTotal())}
                          disabled={digitalProcessing}
                          className="flex-1 bg-kickblue text-black font-bungee text-xs py-4 rounded-2xl border-2 border-black hover:bg-sky-400 transition tracking-wider font-bold shadow-[4px_4px_0px_#000]"
                        >
                          BAYAR LANGSUNG
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex gap-4 border-t border-zinc-900/60 pt-6">
                  <button
                    type="button"
                    onClick={() => setCheckoutStep(1)}
                    className="flex-1 bg-zinc-950 border border-zinc-800 text-zinc-400 hover:text-white font-bungee text-xs py-4 rounded-2xl transition"
                  >
                    KEMBALI
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* RIGHT AREA: CART SIDE PANEL (4 cols) */}
          <div className="lg:col-span-4 bg-[#0b0b0d] border border-zinc-900 rounded-3xl p-6 shadow-2xl space-y-6">
            <div className="flex justify-between items-center pb-2 border-b border-zinc-900/60">
              <h2 className="text-lg font-bold text-white flex gap-2 items-center">
                <span>Keranjang</span>
                <span className="text-zinc-500 text-xs font-mono bg-zinc-950 px-2 py-0.5 rounded border border-zinc-900">{cart.length} item</span>
              </h2>
              {cart.length > 0 && (
                <button
                  onClick={() => { setCart([]); setAppliedPromo(null); setCheckoutStep(0); }}
                  className="text-[10px] font-bold text-red-500 hover:underline uppercase tracking-wider"
                >
                  Kosongkan
                </button>
              )}
            </div>

            {cart.length === 0 ? (
              <div className="py-20 text-center text-zinc-500 border border-dashed border-zinc-900 rounded-2xl space-y-3">
                <svg className="w-10 h-10 mx-auto text-zinc-700" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007ZM8.625 10.5a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm7.5 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
                </svg>
                <p className="text-xs">Klik menu kopi di kiri untuk memesan</p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Cart Items List */}
                <div className="space-y-3 max-h-[260px] overflow-y-auto pr-1 divide-y divide-zinc-900 scrollbar-thin scrollbar-thumb-zinc-900">
                  {cart.map((item) => (
                    <div key={item.cart_item_id} className="pt-3 flex justify-between items-center gap-3">
                      {item.image ? (
                        <img
                          src={`http://127.0.0.1:8000${item.image}`}
                          alt={item.name}
                          className="w-10 h-10 object-cover rounded-xl border border-zinc-900 shrink-0 bg-zinc-950"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-xl border border-dashed border-zinc-900 bg-zinc-950/20 flex items-center justify-center text-[8px] text-zinc-600 font-bold shrink-0 uppercase tracking-widest">
                          Coffee
                        </div>
                      )}
                      
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-white leading-tight truncate">{item.name}</p>
                        
                        {/* Customization Details Subtext */}
                        {item.customization && (
                          <p className="text-[9px] text-zinc-500 font-medium truncate mt-0.5">
                            {item.customization.size} &bull; {item.customization.ice} Ice &bull; {item.customization.sugar} Sugar
                            {item.customization.toppings.length > 0 && ` &bull; ${item.customization.toppings.join(", ")}`}
                          </p>
                        )}
                        <p className="text-[10px] text-kickyellow font-bold font-mono mt-0.5">
                          Rp {item.price.toLocaleString("id-ID")}
                        </p>
                      </div>

                      {/* Qty Actions */}
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => updateCartQty(item.cart_item_id, item.qty - 1)}
                          className="bg-zinc-950 text-zinc-400 w-5 h-5 rounded border border-zinc-900 flex items-center justify-center text-xs hover:bg-zinc-900 hover:text-white"
                        >
                          -
                        </button>
                        <span className="text-xs font-mono font-bold text-white w-5 text-center">{item.qty}</span>
                        <button
                          onClick={() => updateCartQty(item.cart_item_id, item.qty + 1)}
                          className="bg-zinc-950 text-zinc-400 w-5 h-5 rounded border border-zinc-900 flex items-center justify-center text-xs hover:bg-zinc-900 hover:text-white"
                        >
                          +
                        </button>
                      </div>

                      <div className="text-right">
                        <p className="text-xs font-bold font-mono text-white">Rp {(item.qty * item.price).toLocaleString("id-ID")}</p>
                        <button
                          onClick={() => removeFromCart(item.cart_item_id)}
                          className="text-[9px] text-red-500 hover:underline mt-1 font-bold uppercase tracking-wider block ml-auto"
                        >
                          Hapus
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Promo Code Coupon Area */}
                <div className="border-t border-zinc-900 pt-4">
                  {appliedPromo ? (
                    <div className="bg-green-950/40 border border-green-900/60 p-3 rounded-2xl flex justify-between items-center text-xs">
                      <div className="flex items-center gap-2 text-green-400">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 6v.75m0 3v.75m0 3v.75m0 3V18m-9-5.25h5.25M7.5 15h3M3.375 5.25c-.621 0-1.125.504-1.125 1.125v3.026a2.999 2.999 0 0 1 0 5.198v3.026c0 .621.504 1.125 1.125 1.125h17.25c.621 0 1.125-.504 1.125-1.125v-3.026a2.999 2.999 0 0 1 0-5.198V6.375c0-.621-.504-1.125-1.125-1.125H3.375Z" />
                        </svg>
                        <span className="font-bold">PROMO: {appliedPromo.code}</span>
                      </div>
                      <button
                        onClick={removePromo}
                        className="text-zinc-500 hover:text-white font-bold"
                      >
                        Hapus [X]
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={applyPromoCode} className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Masukkan Kode Promo (DISKON10)"
                        value={promoCodeInput}
                        onChange={(e) => setPromoCodeInput(e.target.value)}
                        className="flex-1 bg-zinc-950 border border-zinc-900 px-3 py-2 rounded-xl text-xs text-white placeholder:text-zinc-700 focus:outline-none focus:border-kickblue"
                      />
                      <button
                        type="submit"
                        className="bg-zinc-950 text-kickblue border border-zinc-900 px-4 py-2 rounded-xl text-xs font-bold hover:bg-zinc-900 transition"
                      >
                        PAKAI
                      </button>
                    </form>
                  )}
                </div>

                {/* Subtotal calculations list */}
                <div className="bg-zinc-950 p-4 rounded-2xl border border-zinc-900 space-y-2.5">
                  <div className="flex justify-between text-xs text-zinc-500 font-medium">
                    <span>Subtotal</span>
                    <span>Rp {calculateSubtotal().toLocaleString("id-ID")}</span>
                  </div>
                  {getPromoDiscount() > 0 && (
                    <div className="flex justify-between text-xs text-red-500 font-medium">
                      <span>Diskon Promo</span>
                      <span>- Rp {getPromoDiscount().toLocaleString("id-ID")}</span>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-zinc-900 pt-3.5 text-sm font-bold text-white">
                    <span>Total Tagihan</span>
                    <span className="text-kickyellow font-mono text-base">
                      Rp {calculateTotal().toLocaleString("id-ID")}
                    </span>
                  </div>
                </div>

                {/* Big checkout button */}
                {checkoutStep === 0 && (
                  <button
                    type="button"
                    onClick={() => setCheckoutStep(1)}
                    className="w-full bg-kickyellow text-black font-bungee text-xs py-4 rounded-2xl border-2 border-black hover:bg-yellow-300 transition duration-300 tracking-wider font-bold shadow-[4px_4px_0px_#000] mt-4"
                  >
                    PROSES CHECKOUT
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      ) : (
        /* TRANSACTION HISTORY VIEW */
        <div className="space-y-6">
          {loading ? (
            <div className="text-zinc-500 py-16 text-center">
              <div className="w-10 h-10 border-4 border-zinc-900 border-t-kickblue rounded-full animate-spin mx-auto mb-3"></div>
              <span>Memuat riwayat transaksi...</span>
            </div>
          ) : (
            <div className="bg-[#0b0b0d] border border-zinc-900 rounded-2xl overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead className="bg-[#0e0e11] border-b border-zinc-900 text-zinc-500 text-xs font-semibold uppercase tracking-wider">
                    <tr>
                      <th className="p-4 text-left">No. Invoice</th>
                      <th className="p-4 text-left">Pelanggan</th>
                      <th className="p-4 text-left">Tanggal / Waktu</th>
                      <th className="p-4 text-left">Pembayaran</th>
                      <th className="p-4 text-right">Total</th>
                      <th className="p-4 text-center">Rincian</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-900/60 text-zinc-300">
                    {transactions.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="p-8 text-center text-zinc-500">
                          Belum ada transaksi yang tercatat.
                        </td>
                      </tr>
                    ) : (
                      transactions.map((tx) => (
                        <TransactionRow key={tx.id} transaction={tx} />
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* CUSTOMIZE MODAL */}
      {showCustomizeModal && customizingProduct && (
        <div className="fixed inset-0 bg-black/85 flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white border-4 border-black p-6 rounded-3xl w-full max-w-md shadow-[12px_12px_0px_#000] text-black relative">
            <button
              onClick={() => setShowCustomizeModal(false)}
              className="absolute top-4 right-4 text-zinc-500 hover:text-black font-bungee text-xs bg-zinc-100 hover:bg-zinc-200 border-2 border-black w-7 h-7 rounded-lg flex items-center justify-center"
            >
              X
            </button>

            {/* Header info */}
            <div className="mb-6">
              <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">KUSTOMISASI RESEP</span>
              <h3 className="text-2xl font-luckiest text-kickblue tracking-wide mt-1 uppercase leading-none">
                {customizingProduct.name}
              </h3>
            </div>

            {/* Customization steps */}
            <div className="space-y-4 text-xs font-semibold">
              {/* Size Selector */}
              <div>
                <label className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider block mb-2">PILIH UKURAN</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: "S", label: "S (Small)", desc: "- Rp 2k" },
                    { id: "M", label: "M (Medium)", desc: "Normal" },
                    { id: "L", label: "L (Large)", desc: "+ Rp 4k" }
                  ].map((sz) => (
                    <button
                      key={sz.id}
                      type="button"
                      onClick={() => setCustomOptions({ ...customOptions, size: sz.id })}
                      className={`p-2.5 border-2 border-black font-luckiest text-[10px] uppercase rounded-xl transition ${
                        customOptions.size === sz.id 
                          ? "bg-kickblue text-black" 
                          : "bg-zinc-50 text-zinc-400 hover:text-black"
                      }`}
                    >
                      <span>{sz.label}</span>
                      <span className="block text-[8px] font-normal lowercase">{sz.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Ice Level */}
              <div>
                <label className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider block mb-2">TINGKAT ES (ICE LEVEL)</label>
                <div className="grid grid-cols-4 gap-1.5">
                  {["Normal", "Less", "Light", "No Ice"].map((iceOpt) => (
                    <button
                      key={iceOpt}
                      type="button"
                      onClick={() => setCustomOptions({ ...customOptions, ice: iceOpt })}
                      className={`py-2 px-1 border-2 border-black font-luckiest text-[9px] uppercase rounded-xl transition ${
                        customOptions.ice === iceOpt 
                          ? "bg-kickyellow text-black" 
                          : "bg-zinc-50 text-zinc-400 hover:text-black"
                      }`}
                    >
                      {iceOpt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Sugar Level */}
              <div>
                <label className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider block mb-2">TINGKAT GULA (SUGAR)</label>
                <div className="grid grid-cols-5 gap-1">
                  {["100%", "75%", "50%", "25%", "0%"].map((sugarOpt) => (
                    <button
                      key={sugarOpt}
                      type="button"
                      onClick={() => setCustomOptions({ ...customOptions, sugar: sugarOpt })}
                      className={`py-2 border-2 border-black font-luckiest text-[9px] uppercase rounded-xl transition ${
                        customOptions.sugar === sugarOpt 
                          ? "bg-kickyellow text-black" 
                          : "bg-zinc-50 text-zinc-400 hover:text-black"
                      }`}
                    >
                      {sugarOpt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Extra Toppings */}
              <div>
                <label className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider block mb-2">TAMBAHAN TOPPING</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: "Extra Shot", label: "Extra Shot (+Rp 5.000)" },
                    { id: "Hazelnut Syrup", label: "Hazelnut Syrup (+Rp 4.000)" }
                  ].map((top) => {
                    const isSelected = customOptions.toppings.includes(top.id);
                    return (
                      <button
                        key={top.id}
                        type="button"
                        onClick={() => {
                          const updated = isSelected
                            ? customOptions.toppings.filter(t => t !== top.id)
                            : [...customOptions.toppings, top.id];
                          setCustomOptions({ ...customOptions, toppings: updated });
                        }}
                        className={`p-2.5 border-2 border-black font-luckiest text-[9px] uppercase rounded-xl transition text-left ${
                          isSelected 
                            ? "bg-sky-400 text-black animate-pulse" 
                            : "bg-zinc-50 text-zinc-400 hover:text-black"
                        }`}
                      >
                        {top.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quantity selector */}
              <div className="border-t border-zinc-200 pt-4 flex justify-between items-center mt-6">
                <div>
                  <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider block">KUANTITAS</span>
                  <div className="flex items-center gap-3 mt-1.5">
                    <button
                      type="button"
                      onClick={() => setCustomQty(Math.max(1, customQty - 1))}
                      className="w-8 h-8 rounded-xl border-2 border-black bg-zinc-100 hover:bg-zinc-200 flex items-center justify-center font-bold text-sm"
                    >
                      -
                    </button>
                    <span className="w-8 text-center font-mono font-bold text-sm">{customQty}</span>
                    <button
                      type="button"
                      onClick={() => setCustomQty(Math.min(customizingProduct.stock, customQty + 1))}
                      className="w-8 h-8 rounded-xl border-2 border-black bg-zinc-100 hover:bg-zinc-200 flex items-center justify-center font-bold text-sm"
                    >
                      +
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={addCustomizedToCart}
                  className="bg-kickyellow text-black font-bungee text-xs py-3.5 px-6 rounded-2xl border-2 border-black hover:bg-yellow-300 transition duration-300 tracking-wider font-bold shadow-[4px_4px_0px_#000]"
                >
                  ADD TO CART
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* RECEIPT PREVIEW MODAL */}
      {showReceiptModal && receiptData && (
        <div className="fixed inset-0 bg-black/85 flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white text-black p-6 rounded-3xl w-full max-w-sm font-mono shadow-2xl relative border-4 border-black">
            <button
              onClick={() => setShowReceiptModal(false)}
              className="absolute top-4 right-4 text-zinc-400 hover:text-black font-sans font-bold"
            >
              [TUTUP]
            </button>

            <div className="text-center border-b-2 border-dashed border-zinc-300 pb-4 mb-4 select-none">
              <h3 className="font-luckiest text-kickblue tracking-wide text-2xl logo-outline leading-none">KICKROAST</h3>
              <p className="text-[10px] text-zinc-600 mt-1 font-bold">KAFE KASIR POS STRUK</p>
              <p className="text-[9px] text-zinc-400 mt-0.5 font-bold">INVOICE: {receiptData.invoice_number}</p>
            </div>

            <div className="text-xs space-y-1 border-b border-dashed border-zinc-300 pb-4 mb-4">
              <div className="flex justify-between">
                <span>Tanggal:</span>
                <span>{new Date(receiptData.transaction_date).toLocaleString("id-ID")}</span>
              </div>
              <div className="flex justify-between">
                <span>Pelanggan:</span>
                <span>{receiptData.customer?.name || "Customer Umum (Walk-In)"}</span>
              </div>
              <div className="flex justify-between">
                <span>Metode Bayar:</span>
                <span className="uppercase font-bold">{receiptData.payment_method}</span>
              </div>
            </div>

            {/* Receipt Items */}
            <div className="text-xs space-y-2 border-b border-dashed border-zinc-300 pb-4 mb-4">
              {receiptData.details?.map((detail) => (
                <div key={detail.id} className="flex justify-between items-start">
                  <div>
                    <span className="block font-bold">{detail.product?.name}</span>
                    <span className="text-[10px] text-zinc-500">{detail.qty} x Rp {parseFloat(detail.price).toLocaleString("id-ID")}</span>
                  </div>
                  <span className="font-bold">Rp {parseFloat(detail.subtotal).toLocaleString("id-ID")}</span>
                </div>
              ))}
            </div>

            {/* Calculations */}
            <div className="text-xs space-y-1.5">
              <div className="flex justify-between font-bold text-sm">
                <span>TOTAL AKHIR:</span>
                <span>Rp {parseFloat(receiptData.total).toLocaleString("id-ID")}</span>
              </div>
              <div className="flex justify-between text-zinc-600">
                <span>UANG DIBAYAR:</span>
                <span>Rp {parseFloat(receiptData.paid).toLocaleString("id-ID")}</span>
              </div>
              <div className="flex justify-between text-green-600 font-bold border-t border-zinc-200 pt-1.5">
                <span>KEMBALIAN:</span>
                <span>Rp {parseFloat(receiptData.change).toLocaleString("id-ID")}</span>
              </div>
            </div>

            <div className="text-center text-[10px] text-zinc-400 mt-8 border-t border-dashed border-zinc-200 pt-4 select-none">
              Terima kasih telah berkunjung!<br />
              Kunjungi instagram kami @kickroast.coffee
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

// Expandable Row Component for Transaction History
function TransactionRow({ transaction }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <>
      <tr className="hover:bg-zinc-950/40 transition">
        <td className="p-4 font-mono font-semibold text-kickblue">#{transaction.invoice_number}</td>
        <td className="p-4 font-bold">{transaction.customer?.name || "Customer Umum"}</td>
        <td className="p-4 text-xs text-zinc-500">
          {new Date(transaction.transaction_date || transaction.created_at).toLocaleString("id-ID")}
        </td>
        <td className="p-4 uppercase text-xs font-mono text-zinc-400 font-bold">{transaction.payment_method}</td>
        <td className="p-4 text-right font-bold text-kickyellow">
          Rp {parseFloat(transaction.total).toLocaleString("id-ID")}
        </td>
        <td className="p-4 text-center">
          <button
            onClick={() => setExpanded(!expanded)}
            className="text-kickblue hover:underline text-xs font-bold uppercase tracking-wider"
          >
            {expanded ? "Tutup Rincian" : "Lihat Item"}
          </button>
        </td>
      </tr>
      {expanded && (
        <tr className="bg-zinc-950/30">
          <td colSpan="6" className="p-4 border-l-4 border-kickblue">
            <div className="max-w-md space-y-3">
              <h4 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1">Rincian Belanja Menu</h4>
              <div className="divide-y divide-zinc-900 border-t border-b border-zinc-900/60 py-1">
                {transaction.details?.map((detail) => (
                  <div key={detail.id} className="py-2 flex justify-between text-xs">
                    <div>
                      <span className="font-bold text-white block">{detail.product?.name}</span>
                      <span className="text-zinc-500 text-[10px]">{detail.qty} x Rp {parseFloat(detail.price).toLocaleString("id-ID")}</span>
                    </div>
                    <span className="text-zinc-300 font-mono font-semibold">Rp {parseFloat(detail.subtotal).toLocaleString("id-ID")}</span>
                  </div>
                ))}
              </div>
              <div className="flex justify-between text-xs font-bold text-white mt-2">
                <span>TOTAL TRANSAKSI:</span>
                <span className="text-kickyellow">Rp {parseFloat(transaction.total).toLocaleString("id-ID")}</span>
              </div>
              <div className="flex justify-between text-[10px] text-zinc-500 font-medium">
                <span>KEMBALIAN:</span>
                <span>Rp {parseFloat(transaction.change).toLocaleString("id-ID")}</span>
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

export default TransactionsPage;
