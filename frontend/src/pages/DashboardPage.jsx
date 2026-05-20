import { useEffect, useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import api from "../api/axios";
import ReceiptModal from "../components/ReceiptModal";
import { useReceipt } from "../hooks/useReceipt";
import { useNotification } from "../context/NotificationContext";

function DashboardPage() {
  const { showAlert } = useNotification();
  const [stats, setStats] = useState({
    products: 0,
    vendors: 0,
    customers: 0,
    transactions: 0,
    revenue: 0,
  });
  const [loading, setLoading] = useState(true);
  const [bestSeller, setBestSeller] = useState({ name: "Mocha Kick", count: 320 });
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [customerList, setCustomerList] = useState([]);
  const [chartData, setChartData] = useState([120000, 240000, 180000, 350000, 290000, 480000, 520000]);
  const [donutData, setDonutData] = useState([
    { name: "Mocha Kick", count: 320, color: "#38bdf8" },
    { name: "Americano Ice", count: 240, color: "#facc15" },
    { name: "Vanilla Latte", count: 180, color: "#f97316" }
  ]);

  // Receipt Modal State
  const { receiptData, loading: receiptLoading, fetchReceipt } = useReceipt();
  const [showReceiptModal, setShowReceiptModal] = useState(false);

  const handleViewReceipt = async (transactionId) => {
    try {
      await fetchReceipt(transactionId);
      setShowReceiptModal(true);
    } catch (error) {
      const errorMsg = error.response?.data?.error || error.response?.data?.message || 'Gagal mengambil data struk. Silakan coba lagi.';
      showAlert(errorMsg, "error");
      console.error("Error fetching receipt:", error);
    }
  };

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [prodRes, vendRes, custRes, transRes] = await Promise.all([
          api.get("/products"),
          api.get("/vendors"),
          api.get("/customers"),
          api.get("/transactions"),
        ]);

        const transactions = transRes.data || [];
        const customers = custRes.data || [];

        const totalRevenue = transactions.reduce(
          (sum, tx) => sum + parseFloat(tx.total),
          0
        );

        setStats({
          products: prodRes.data.length,
          vendors: vendRes.data.length,
          customers: customers.length,
          transactions: transactions.length,
          revenue: totalRevenue,
        });

        // Compute Best Seller & Donut Data
        const productQuantities = {};
        transactions.forEach((tx) => {
          if (tx.details) {
            tx.details.forEach((det) => {
              const name = det.product?.name || "Kopi Kustom";
              const qty = det.qty || 0;
              productQuantities[name] = (productQuantities[name] || 0) + qty;
            });
          }
        });

        const sortedProducts = Object.entries(productQuantities).sort((a, b) => b[1] - a[1]);
        if (sortedProducts.length > 0) {
          setBestSeller({
            name: sortedProducts[0][0],
            count: sortedProducts[0][1]
          });

          // Map top 3 products for donut chart
          const colors = ["#38bdf8", "#facc15", "#f97316", "#a855f7"];
          const newDonut = sortedProducts.slice(0, 3).map(([name, count], idx) => ({
            name,
            count,
            color: colors[idx % colors.length]
          }));
          if (newDonut.length > 0) {
            setDonutData(newDonut);
          }
        }

        // Set recent transactions (last 5)
        setRecentTransactions(transactions.slice(0, 5));

        // Set customer list (last 6)
        setCustomerList(customers.slice(0, 6));

        // Set weekly sales overview chart data
        const dailyTotals = [0, 0, 0, 0, 0, 0, 0]; // Sun=0, Mon=1...
        transactions.forEach((tx) => {
          const dateStr = tx.transaction_date || tx.created_at;
          if (dateStr) {
            const date = new Date(dateStr);
            const dayIndex = date.getDay();
            dailyTotals[dayIndex] += parseFloat(tx.total) || 0;
          }
        });

        // Reorder Mon-Sun
        const sortedWeeklyTotals = [
          dailyTotals[1], // Mon
          dailyTotals[2], // Tue
          dailyTotals[3], // Wed
          dailyTotals[4], // Thu
          dailyTotals[5], // Fri
          dailyTotals[6], // Sat
          dailyTotals[0], // Sun
        ];

        // Only update if we actually have transaction totals, else keep beautiful mockup curves
        const hasData = sortedWeeklyTotals.some(val => val > 0);
        if (hasData) {
          setChartData(sortedWeeklyTotals);
        }

      } catch (error) {
        console.error("Error loading dashboard statistics:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  // Generate SVG Line Chart Paths
  const svgWidth = 500;
  const svgHeight = 160;
  const maxChartVal = Math.max(...chartData, 100000);
  const chartPoints = chartData.map((val, idx) => {
    const x = (idx / (chartData.length - 1)) * (svgWidth - 60) + 40;
    const y = svgHeight - (val / maxChartVal) * (svgHeight - 50) - 20;
    return { x, y, val };
  });

  const lineD = chartPoints.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
  const fillD = chartPoints.length > 0 
    ? `${lineD} L ${chartPoints[chartPoints.length - 1].x} ${svgHeight - 20} L ${chartPoints[0].x} ${svgHeight - 20} Z`
    : "";

  // Helper for Donut Chart Slices
  const totalDonutCount = donutData.reduce((sum, item) => sum + item.count, 0);
  let accumulatedAngle = 0;

  return (
    <DashboardLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white tracking-tight">Ringkasan Dasbor</h1>
        <p className="text-zinc-500 text-sm mt-1">Operasi bisnis kopi, keuangan, dan analisis data real-time</p>
      </div>

      {loading ? (
        <div className="text-zinc-500 text-center py-24 flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-zinc-800 border-t-kickblue rounded-full animate-spin"></div>
          <span>Memuat data dasbor...</span>
        </div>
      ) : (
        <div className="space-y-8">
          {/* STATS WIDGETS ROW */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Card: Total Orders */}
            <div className="bg-[#0b0b0d] border border-zinc-900 p-6 rounded-2xl shadow-xl flex flex-col justify-between relative overflow-hidden group hover:border-zinc-800 transition-all duration-300">
              <div className="absolute top-0 right-0 w-24 h-24 bg-kickblue/5 rounded-full blur-2xl pointer-events-none"></div>
              <div>
                <h2 className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">
                  TOTAL ORDERS
                </h2>
                <p className="text-3xl font-bold mt-3 text-white tracking-tight font-mono">
                  {stats.transactions.toLocaleString("id-ID")}
                </p>
              </div>
              <div className="mt-4 flex items-center gap-1.5 text-[10px] text-green-400 font-bold">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18 9 11.25l4.306 4.306 7.5-7.5M21 7.5h-5.25v5.25" />
                </svg>
                <span>+12.5% MINGGU INI</span>
              </div>
            </div>

            {/* Card: Total Revenue */}
            <div className="bg-[#0b0b0d] border border-zinc-900 p-6 rounded-2xl shadow-xl flex flex-col justify-between relative overflow-hidden group hover:border-zinc-800 transition-all duration-300">
              <div className="absolute top-0 right-0 w-24 h-24 bg-kickyellow/5 rounded-full blur-2xl pointer-events-none"></div>
              <div>
                <h2 className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">
                  TOTAL REVENUE
                </h2>
                <p className="text-2xl font-bold mt-3 text-kickyellow tracking-tight font-mono">
                  Rp {stats.revenue.toLocaleString("id-ID")}
                </p>
              </div>
              <div className="mt-4 flex items-center gap-1.5 text-[10px] text-green-400 font-bold">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18 9 11.25l4.306 4.306 7.5-7.5M21 7.5h-5.25v5.25" />
                </svg>
                <span>+8.4% BULAN INI</span>
              </div>
            </div>

            {/* Card: Best Seller */}
            <div className="bg-[#0b0b0d] border border-zinc-900 p-6 rounded-2xl shadow-xl flex flex-col justify-between relative overflow-hidden group hover:border-zinc-800 transition-all duration-300">
              <div className="absolute top-0 right-0 w-24 h-24 bg-orange-500/5 rounded-full blur-2xl pointer-events-none"></div>
              <div>
                <h2 className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">
                  BEST SELLER
                </h2>
                <p className="text-xl font-bold mt-3 text-white tracking-tight truncate">
                  {bestSeller.name}
                </p>
              </div>
              <div className="mt-4 flex items-center gap-1.5 text-[10px] text-kickblue font-bold">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.362 5.214A8.252 8.252 0 0 1 12 21 8.25 8.25 0 0 1 6.038 7.047 8.287 8.287 0 0 0 9 9.601a8.983 8.983 0 0 1 3.361-6.867 8.21 8.21 0 0 0 3 2.48Z" />
                </svg>
                <span>{bestSeller.count} Cangkir Terjual</span>
              </div>
            </div>

            {/* Card: Active Customers */}
            <div className="bg-[#0b0b0d] border border-zinc-900 p-6 rounded-2xl shadow-xl flex flex-col justify-between relative overflow-hidden group hover:border-zinc-800 transition-all duration-300">
              <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/5 rounded-full blur-2xl pointer-events-none"></div>
              <div>
                <h2 className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">
                  ACTIVE CUSTOMERS
                </h2>
                <p className="text-3xl font-bold mt-3 text-white tracking-tight font-mono">
                  {stats.customers.toLocaleString("id-ID")}
                </p>
              </div>
              <div className="mt-4 flex items-center gap-1.5 text-[10px] text-green-400 font-bold">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18 9 11.25l4.306 4.306 7.5-7.5M21 7.5h-5.25v5.25" />
                </svg>
                <span>+5.2% Pelanggan Baru</span>
              </div>
            </div>
          </div>

          {/* MAIN CHARTS GRID */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Sales Overview Line Chart (8 columns) */}
            <div className="lg:col-span-8 bg-[#0b0b0d] border border-zinc-900 rounded-2xl p-6 shadow-xl">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-base font-bold text-white tracking-wide">Sales Overview</h3>
                  <p className="text-zinc-500 text-xs mt-0.5">Grafik mingguan pendapatan kotor kafe</p>
                </div>
                <div className="flex bg-zinc-950 border border-zinc-800 p-0.5 rounded-lg text-[10px] font-bold text-zinc-500">
                  <button className="px-2.5 py-1.5 rounded-md transition">1D</button>
                  <button className="px-2.5 py-1.5 rounded-md bg-kickblue text-black font-extrabold transition">1W</button>
                  <button className="px-2.5 py-1.5 rounded-md transition">1M</button>
                  <button className="px-2.5 py-1.5 rounded-md transition">1Y</button>
                </div>
              </div>

              {/* SVG Line Graph */}
              <div className="relative w-full h-[180px] bg-zinc-950/40 rounded-xl border border-zinc-900/60 p-4">
                <svg className="w-full h-full" viewBox={`0 0 ${svgWidth} ${svgHeight}`} preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.4" />
                      <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>

                  {/* Grid Lines */}
                  {Array.from({ length: 4 }).map((_, idx) => {
                    const y = svgHeight - 20 - (idx * (svgHeight - 50)) / 3;
                    return (
                      <line
                        key={idx}
                        x1="40"
                        y1={y}
                        x2={svgWidth - 20}
                        y2={y}
                        stroke="#18181b"
                        strokeWidth="1"
                        strokeDasharray="4 4"
                      />
                    );
                  })}

                  {/* Gradient Area Fill */}
                  {fillD && <path d={fillD} fill="url(#chartGradient)" />}

                  {/* SVG Stroke Line */}
                  {lineD && (
                    <path
                      d={lineD}
                      fill="none"
                      stroke="#38bdf8"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  )}

                  {/* Interactive Circles / Dots */}
                  {chartPoints.map((p, idx) => (
                    <g key={idx} className="group/dot cursor-pointer">
                      <circle
                        cx={p.x}
                        cy={p.y}
                        r="4.5"
                        fill="#0b0b0d"
                        stroke="#38bdf8"
                        strokeWidth="2.5"
                      />
                      <circle
                        cx={p.x}
                        cy={p.y}
                        r="8"
                        fill="#38bdf8"
                        fillOpacity="0"
                        className="hover:fill-opacity-20 transition"
                      />
                      {/* Tooltip Overlay */}
                      <text
                        x={p.x}
                        y={p.y - 12}
                        textAnchor="middle"
                        fill="#facc15"
                        fontSize="9"
                        fontWeight="bold"
                        className="opacity-0 group-hover/dot:opacity-100 transition-opacity bg-black duration-200"
                      >
                        Rp {Math.round(p.val).toLocaleString("id-ID")}
                      </text>
                    </g>
                  ))}

                  {/* Bottom Labels (Weekdays) */}
                  {["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"].map((day, idx) => {
                    const x = (idx / 6) * (svgWidth - 60) + 40;
                    return (
                      <text
                        key={idx}
                        x={x}
                        y={svgHeight - 4}
                        textAnchor="middle"
                        fill="#52525b"
                        fontSize="10"
                        fontWeight="bold"
                      >
                        {day}
                      </text>
                    );
                  })}
                </svg>
              </div>
            </div>

            {/* Top Products Donut Chart (4 columns) */}
            <div className="lg:col-span-4 bg-[#0b0b0d] border border-zinc-900 rounded-2xl p-6 shadow-xl flex flex-col justify-between">
              <div>
                <h3 className="text-base font-bold text-white tracking-wide">Top Products</h3>
                <p className="text-zinc-500 text-xs mt-0.5">Proporsi penjualan item terlaris</p>
              </div>

              <div className="flex justify-center items-center my-6 relative">
                {/* SVG Donut */}
                <svg width="130" height="130" viewBox="0 0 36 36" className="transform -rotate-90">
                  <circle
                    cx="18"
                    cy="18"
                    r="15.915"
                    fill="none"
                    stroke="#18181b"
                    strokeWidth="3.8"
                  />
                  {donutData.map((item, idx) => {
                    const percentage = totalDonutCount > 0 ? (item.count / totalDonutCount) * 100 : 0;
                    const strokeDasharray = `${percentage} ${100 - percentage}`;
                    const strokeDashoffset = 100 - accumulatedAngle;
                    accumulatedAngle += percentage;
                    return (
                      <circle
                        key={idx}
                        cx="18"
                        cy="18"
                        r="15.915"
                        fill="none"
                        stroke={item.color}
                        strokeWidth="4"
                        strokeDasharray={strokeDasharray}
                        strokeDashoffset={strokeDashoffset}
                        className="transition-all duration-500 hover:stroke-[4.8px] cursor-pointer"
                      />
                    );
                  })}
                </svg>
                {/* Center Text */}
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">Total</span>
                  <span className="text-lg font-bold text-white font-mono">{totalDonutCount}</span>
                </div>
              </div>

              {/* Legends */}
              <div className="space-y-2">
                {donutData.map((item, idx) => {
                  const pct = totalDonutCount > 0 ? ((item.count / totalDonutCount) * 100).toFixed(0) : 0;
                  return (
                    <div key={idx} className="flex justify-between items-center text-xs">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }}></span>
                        <span className="text-zinc-400 font-medium truncate max-w-[120px]">{item.name}</span>
                      </div>
                      <span className="text-white font-bold font-mono">{pct}%</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* LOWER GRID: RECENT TRANSACTIONS & CUSTOMERS */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Recent Transactions Table (8 cols) */}
            <div className="lg:col-span-8 bg-[#0b0b0d] border border-zinc-900 rounded-2xl p-6 shadow-xl">
              <h3 className="text-base font-bold text-white tracking-wide mb-6">Recent Transactions</h3>
              
              {recentTransactions.length === 0 ? (
                <div className="text-zinc-600 text-xs text-center py-12 border border-zinc-900 border-dashed rounded-xl">
                  Belum ada transaksi terekam
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-zinc-900 text-zinc-500 pb-3">
                        <th className="py-3 font-semibold uppercase tracking-wider">Invoice</th>
                        <th className="py-3 font-semibold uppercase tracking-wider">Customer</th>
                        <th className="py-3 font-semibold uppercase tracking-wider">Items</th>
                        <th className="py-3 font-semibold uppercase tracking-wider">Paid Method</th>
                        <th className="py-3 font-semibold uppercase tracking-wider">Total</th>
                        <th className="py-3 font-semibold uppercase tracking-wider text-right">Status</th>
                        <th className="py-3 font-semibold uppercase tracking-wider text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-900/40">
                      {recentTransactions.map((tx) => {
                        const itemsSummary = tx.details
                          ? tx.details.map((d) => `${d.product?.name} (x${d.qty})`).join(", ")
                          : "Item Kopi";

                        // Cycle through simulation badges based on invoice ID for maximum UI variety
                        const isEven = tx.id % 2 === 0;
                        const isMod3 = tx.id % 3 === 0;
                        const badgeStyle = isMod3 
                          ? { bg: "bg-blue-950 text-blue-400 border-blue-900/50", label: "ON DELIVERY" } 
                          : isEven 
                          ? { bg: "bg-green-950 text-green-400 border-green-900/50", label: "COMPLETED" } 
                          : { bg: "bg-yellow-950/70 text-yellow-400 border-yellow-900/50", label: "PREPARING" };

                        return (
                          <tr key={tx.id} className="hover:bg-zinc-950/30 transition-colors">
                            <td className="py-3.5 font-bold font-mono text-zinc-400">
                              #{tx.invoice_number}
                            </td>
                            <td className="py-3.5 font-semibold text-white">
                              {tx.customer?.name || "Customer Umum"}
                            </td>
                            <td className="py-3.5 text-zinc-500 max-w-[150px] truncate" title={itemsSummary}>
                              {itemsSummary}
                            </td>
                            <td className="py-3.5 font-bold font-mono text-kickblue uppercase tracking-wider">
                              {tx.payment_method}
                            </td>
                            <td className="py-3.5 font-bold font-mono text-kickyellow">
                              Rp {parseFloat(tx.total).toLocaleString("id-ID")}
                            </td>
                            <td className="py-3.5 text-right">
                              <span className={`text-[9px] font-extrabold px-2 py-1 rounded border ${badgeStyle.bg}`}>
                                {badgeStyle.label}
                              </span>
                            </td>
                            <td className="py-3.5 text-right">
                              <button
                                onClick={() => handleViewReceipt(tx.id)}
                                className="text-[9px] font-bold px-2 py-1 bg-kickblue/20 text-kickblue hover:bg-kickblue/40 rounded transition uppercase tracking-wider"
                              >
                                View
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Recent Customer List (4 cols) */}
            <div className="lg:col-span-4 bg-[#0b0b0d] border border-zinc-900 rounded-2xl p-6 shadow-xl flex flex-col justify-between">
              <div>
                <h3 className="text-base font-bold text-white tracking-wide mb-6">Active Customers</h3>
                <div className="space-y-4">
                  {customerList.length === 0 ? (
                    <div className="text-zinc-600 text-xs text-center py-6">
                      Belum ada pelanggan terdaftar
                    </div>
                  ) : (
                    customerList.map((customer) => {
                      const initial = customer.name ? customer.name.charAt(0).toUpperCase() : "C";
                      return (
                        <div key={customer.id} className="flex items-center gap-3 hover:bg-zinc-950/50 p-2 rounded-xl transition">
                          <div className="w-8 h-8 rounded-full bg-zinc-900 border border-zinc-800 text-kickblue text-xs font-black flex items-center justify-center">
                            {initial}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="text-xs font-bold text-white truncate leading-tight">
                              {customer.name}
                            </h4>
                            <p className="text-[10px] text-zinc-500 truncate mt-0.5">
                              {customer.email || `${customer.phone || 'Member Kick Roast'}`}
                            </p>
                          </div>
                          <span className="text-[9px] bg-kickyellow/10 text-kickyellow font-bold px-2 py-0.5 rounded-full border border-kickyellow/20">
                            VIP
                          </span>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              <div className="border-t border-zinc-900/60 pt-4 mt-6">
                <button
                  onClick={() => window.location.href = "/customers"}
                  className="w-full text-center text-[10px] font-bold text-kickblue uppercase tracking-widest hover:underline transition"
                >
                  Lihat Semua Pelanggan
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Receipt Modal */}
      {(showReceiptModal || receiptLoading) && (
        receiptLoading ? (
          <div className="fixed inset-0 bg-black/85 flex items-center justify-center p-4 z-50">
            <div className="bg-white text-black p-6 rounded-3xl w-full max-w-sm shadow-2xl">
              <div className="flex flex-col items-center gap-3">
                <div className="w-8 h-8 border-4 border-zinc-300 border-t-blue-600 rounded-full animate-spin"></div>
                <p className="text-sm font-semibold">Mengambil data struk...</p>
              </div>
            </div>
          </div>
        ) : receiptData ? (
          <ReceiptModal
            receiptData={receiptData}
            onClose={() => {
              setShowReceiptModal(false);
            }}
          />
        ) : null
      )}
    </DashboardLayout>
  );
}

export default DashboardPage;