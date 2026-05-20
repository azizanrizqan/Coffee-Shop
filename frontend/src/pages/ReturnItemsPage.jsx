import { useEffect, useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import api from "../api/axios";

import { useNotification } from "../context/NotificationContext";

function ReturnItemsPage() {
  const [returns, setReturns] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const { showAlert } = useNotification();

  // Form State
  const [selectedTxId, setSelectedTxId] = useState("");
  const [selectedProductId, setSelectedProductId] = useState("");
  const [qty, setQty] = useState("");
  const [reason, setReason] = useState("");

  const loadData = async () => {
    setLoading(true);
    try {
      const returnRes = await api.get("/return-items");
      setReturns(returnRes.data);
      const txRes = await api.get("/transactions");
      setTransactions(txRes.data);
    } catch (error) {
      console.error("Error loading returns/transactions:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenAdd = () => {
    setSelectedTxId("");
    setSelectedProductId("");
    setQty("");
    setReason("");
    setShowModal(true);
  };

  // Find products bought in the selected transaction
  const currentTransaction = transactions.find(t => t.id === parseInt(selectedTxId));
  const availableProducts = currentTransaction?.details || [];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedTxId || !selectedProductId || !qty || !reason) {
      showAlert("Silakan isi semua bidang.", "error");
      return;
    }

    try {
      const payload = {
        transaction_id: parseInt(selectedTxId),
        product_id: parseInt(selectedProductId),
        qty: parseInt(qty),
        reason: reason
      };

      await api.post("/return-items", payload);
      showAlert("Retur barang berhasil didaftarkan. Stok produk telah dipulihkan.", "success");
      setShowModal(false);
      loadData();
    } catch (error) {
      showAlert(error.response?.data?.message || "Pendaftaran retur gagal", "error");
    }
  };

  return (
    <DashboardLayout>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Retur Barang</h1>
          <p className="text-zinc-500 text-sm mt-1">Daftarkan produk yang dikembalikan oleh pelanggan untuk memulihkan stok</p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="bg-kickblue hover:bg-sky-400 text-black font-semibold text-xs px-4 py-2.5 rounded-lg transition duration-200 tracking-wider flex items-center gap-2"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          PROSES RETUR
        </button>
      </div>

      {loading ? (
        <div className="text-center py-12 text-zinc-500">Memuat riwayat retur...</div>
      ) : (
        <div className="bg-[#0b0b0d] border border-zinc-900 rounded-xl overflow-hidden shadow-xl">
          <table className="w-full text-sm">
            <thead className="bg-[#0e0e11] border-b border-zinc-900 text-zinc-400 text-xs font-semibold uppercase tracking-wider">
              <tr>
                <th className="p-4 text-left">No. Invoice</th>
                <th className="p-4 text-left">Produk</th>
                <th className="p-4 text-left">Jumlah Diretur</th>
                <th className="p-4 text-left">Alasan</th>
                <th className="p-4 text-left">Tanggal Retur</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-900 text-zinc-300">
              {returns.length === 0 ? (
                <tr>
                  <td colSpan="5" className="p-8 text-center text-zinc-500">
                    Belum ada retur barang yang didaftarkan.
                  </td>
                </tr>
              ) : (
                returns.map((item) => (
                  <tr key={item.id} className="hover:bg-zinc-900/30 transition">
                    <td className="p-4 font-mono font-semibold text-kickblue">
                      {item.transaction?.invoice_number || "INV-LAMA"}
                    </td>
                    <td className="p-4 font-semibold text-white">{item.product?.name || "Produk Dihapus"}</td>
                    <td className="p-4 font-mono font-bold text-kickyellow">{item.qty} pcs</td>
                    <td className="p-4 text-xs italic text-zinc-400">"{item.reason}"</td>
                    <td className="p-4 text-xs text-zinc-400">
                      {new Date(item.created_at).toLocaleString("id-ID")}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* FORM MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-[#0b0b0d] border border-zinc-800 rounded-2xl p-6 w-full max-w-md shadow-2xl relative">
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 text-zinc-500 hover:text-white"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
              </svg>
            </button>

            <h3 className="text-lg font-bold text-white mb-6">
              Daftarkan Retur Pelanggan
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider block mb-1">
                  Pilih Invoice / Transaksi
                </label>
                <select
                  value={selectedTxId}
                  onChange={(e) => {
                    setSelectedTxId(e.target.value);
                    setSelectedProductId("");
                  }}
                  className="w-full bg-zinc-900 border border-zinc-850 p-3 rounded-lg text-xs text-white focus:outline-none focus:border-kickblue"
                  required
                >
                  <option value="">-- Pilih Invoice Transaksi --</option>
                  {transactions.map((tx) => (
                    <option key={tx.id} value={tx.id}>
                      {tx.invoice_number} ({tx.customer?.name || "Pelanggan Biasa"}) - Rp {parseFloat(tx.total).toLocaleString("id-ID")}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider block mb-1">
                  Pilih Produk untuk Diretur
                </label>
                <select
                  value={selectedProductId}
                  onChange={(e) => setSelectedProductId(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-850 p-3 rounded-lg text-xs text-white focus:outline-none focus:border-kickblue"
                  required
                  disabled={!selectedTxId}
                >
                  <option value="">-- Pilih Produk --</option>
                  {availableProducts.map((item) => (
                    <option key={item.product?.id} value={item.product?.id}>
                      {item.product?.name} (Jumlah dibeli: {item.qty})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider block mb-1">
                  Jumlah Retur
                </label>
                <input
                  type="number"
                  placeholder="Contoh: 1"
                  value={qty}
                  onChange={(e) => setQty(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-850 p-3 rounded-lg text-xs text-white focus:outline-none focus:border-kickblue"
                  required
                  min="1"
                />
              </div>

              <div>
                <label className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider block mb-1">
                  Alasan Retur
                </label>
                <textarea
                  placeholder="Contoh: Rasa rusak, kemasan bocor, salah barang"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  rows="3"
                  className="w-full bg-zinc-900 border border-zinc-850 p-3 rounded-lg text-xs text-white focus:outline-none focus:border-kickblue"
                  required
                />
              </div>

              <div className="flex gap-3 mt-6 pt-4 border-t border-zinc-900">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 border border-zinc-800 text-white font-semibold text-xs py-3 rounded-lg hover:bg-zinc-900 transition"
                >
                  BATAL
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-kickblue text-black font-semibold text-xs py-3 rounded-lg hover:bg-sky-400 transition"
                >
                  KIRIM RETUR
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

export default ReturnItemsPage;
