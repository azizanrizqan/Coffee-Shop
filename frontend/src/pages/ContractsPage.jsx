import { useEffect, useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import api from "../api/axios";

import { useNotification } from "../context/NotificationContext";

function ContractsPage() {
  const [contracts, setContracts] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingContract, setEditingContract] = useState(null);
  const { showAlert, showConfirm } = useNotification();

  // Document Generator Modal State
  const [showDocModal, setShowDocModal] = useState(false);
  const [selectedContract, setSelectedContract] = useState(null);

  // Form fields
  const [vendorId, setVendorId] = useState("");
  const [contractNumber, setContractNumber] = useState("");
  const [objectType, setObjectType] = useState("");
  const [quantity, setQuantity] = useState("");
  const [price, setPrice] = useState("");
  const [paymentType, setPaymentType] = useState("cash");
  const [topDays, setTopDays] = useState("");
  const [returnPolicy, setReturnPolicy] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const getContracts = async () => {
    setLoading(true);
    try {
      const contractRes = await api.get("/contracts");
      setContracts(contractRes.data);
      const vendorRes = await api.get("/vendors");
      setVendors(vendorRes.data);
    } catch (error) {
      console.error("Error loading contracts/vendors:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getContracts();
  }, []);

  const handleOpenAdd = () => {
    setEditingContract(null);
    setVendorId(vendors[0]?.id || "");
    setContractNumber("CON-" + Date.now().toString().slice(-6));
    setObjectType("");
    setQuantity("");
    setPrice("");
    setPaymentType("cash");
    setTopDays("");
    setReturnPolicy("");
    setStartDate("");
    setEndDate("");
    setShowModal(true);
  };

  const handleOpenEdit = (contract) => {
    setEditingContract(contract);
    setVendorId(contract.vendor_id);
    setContractNumber(contract.contract_number);
    setObjectType(contract.object_type);
    setQuantity(contract.quantity);
    setPrice(contract.price);
    setPaymentType(contract.payment_type);
    setTopDays(contract.top_days || "");
    setReturnPolicy(contract.return_policy);
    setStartDate(contract.start_date ? contract.start_date.substring(0, 10) : "");
    setEndDate(contract.end_date ? contract.end_date.substring(0, 10) : "");
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        vendor_id: parseInt(vendorId),
        contract_number: contractNumber,
        object_type: objectType,
        quantity: parseInt(quantity),
        price: parseFloat(price),
        payment_type: paymentType,
        top_days: paymentType === "top" ? parseInt(topDays) : null,
        return_policy: returnPolicy,
        start_date: startDate,
        end_date: endDate,
      };

      if (editingContract) {
        await api.put(`/contracts/${editingContract.id}`, payload);
        showAlert("Kontrak berhasil diperbarui", "success");
      } else {
        await api.post("/contracts", payload);
        showAlert("Kontrak berhasil dibuat", "success");
      }
      setShowModal(false);
      getContracts();
    } catch (error) {
      showAlert(error.response?.data?.message || "Operasi gagal", "error");
    }
  };

  const handleDelete = (id) => {
    showConfirm("Apakah Anda yakin ingin menghapus kontrak ini?", async () => {
      try {
        await api.delete(`/contracts/${id}`);
        showAlert("Kontrak berhasil dihapus", "success");
        getContracts();
      } catch (error) {
        showAlert("Gagal menghapus kontrak", "error");
      }
    });
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <DashboardLayout>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Kontrak</h1>
          <p className="text-zinc-500 text-sm mt-1">Kelola perjanjian pasokan vendor dan kebijakan retur</p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="bg-kickblue hover:bg-sky-400 text-black font-semibold text-xs px-4 py-2.5 rounded-lg transition duration-200 tracking-wider flex items-center gap-2"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          BUAT KONTRAK
        </button>
      </div>

      {loading ? (
        <div className="text-center py-12 text-zinc-500">Memuat kontrak...</div>
      ) : (
        <div className="bg-[#0b0b0d] border border-zinc-900 rounded-xl overflow-x-auto shadow-xl">
          <table className="w-full text-sm min-w-[900px]">
            <thead className="bg-[#0e0e11] border-b border-zinc-900 text-zinc-400 text-xs font-semibold uppercase tracking-wider">
              <tr>
                <th className="p-4 text-left">No. Kontrak</th>
                <th className="p-4 text-left">Vendor</th>
                <th className="p-4 text-left">Objek</th>
                <th className="p-4 text-left">Jumlah</th>
                <th className="p-4 text-left">Harga (Unit)</th>
                <th className="p-4 text-left">Pembayaran</th>
                <th className="p-4 text-left">Durasi</th>
                <th className="p-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-900 text-zinc-300">
              {contracts.length === 0 ? (
                <tr>
                  <td colSpan="8" className="p-8 text-center text-zinc-500">
                    Kontrak tidak ditemukan. Daftarkan kontrak baru untuk melanjutkan.
                  </td>
                </tr>
              ) : (
                contracts.map((contract) => (
                  <tr key={contract.id} className="hover:bg-zinc-900/30 transition">
                    <td className="p-4 font-mono text-kickblue font-semibold">{contract.contract_number}</td>
                    <td className="p-4">{contract.vendor?.name || "Tidak Diketahui"}</td>
                    <td className="p-4">{contract.object_type}</td>
                    <td className="p-4">{contract.quantity}</td>
                    <td className="p-4">Rp {parseFloat(contract.price).toLocaleString("id-ID")}</td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold ${
                        contract.payment_type === "cash" ? "bg-green-950 text-green-400 border border-green-900" : "bg-purple-950 text-purple-400 border border-purple-900"
                      }`}>
                        {contract.payment_type === "cash" ? "Tunai" : "Kredit"} {contract.payment_type === "top" && `(${contract.top_days} hari)`}
                      </span>
                    </td>
                    <td className="p-4 text-xs text-zinc-400">
                      {contract.start_date ? contract.start_date.substring(0, 10) : "-"} s/d {contract.end_date ? contract.end_date.substring(0, 10) : "-"}
                    </td>
                    <td className="p-4 text-center flex justify-center gap-3">
                      <button
                        onClick={() => {
                          setSelectedContract(contract);
                          setShowDocModal(true);
                        }}
                        className="text-kickblue hover:text-sky-300 p-1 text-xs font-semibold uppercase tracking-wider transition"
                      >
                        Dokumen
                      </button>
                      <button
                        onClick={() => handleOpenEdit(contract)}
                        className="text-kickyellow hover:text-yellow-300 p-1 text-xs font-semibold uppercase tracking-wider transition"
                      >
                        Ubah
                      </button>
                      <button
                        onClick={() => handleDelete(contract.id)}
                        className="text-red-400 hover:text-red-300 p-1 text-xs font-semibold uppercase tracking-wider transition"
                      >
                        Hapus
                      </button>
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
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-[#0b0b0d] border border-zinc-800 rounded-2xl p-6 w-full max-w-lg shadow-2xl relative my-8">
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 text-zinc-500 hover:text-white"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
              </svg>
            </button>

            <h3 className="text-lg font-bold text-white mb-6">
              {editingContract ? "Ubah Detail Kontrak" : "Daftarkan Kontrak Pasokan"}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider block mb-1">
                    Nomor Kontrak
                  </label>
                  <input
                    type="text"
                    value={contractNumber}
                    onChange={(e) => setContractNumber(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-850 p-3 rounded-lg text-xs text-white focus:outline-none focus:border-kickblue"
                    required
                  />
                </div>

                <div>
                  <label className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider block mb-1">
                    Vendor / Mitra
                  </label>
                  <select
                    value={vendorId}
                    onChange={(e) => setVendorId(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-850 p-3 rounded-lg text-xs text-white focus:outline-none focus:border-kickblue"
                    required
                  >
                    <option value="" disabled>Pilih Vendor</option>
                    {vendors.map((v) => (
                      <option key={v.id} value={v.id}>{v.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="col-span-1">
                  <label className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider block mb-1">
                    Jenis Objek
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: Biji Kopi"
                    value={objectType}
                    onChange={(e) => setObjectType(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-850 p-3 rounded-lg text-xs text-white focus:outline-none focus:border-kickblue"
                    required
                  />
                </div>

                <div>
                  <label className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider block mb-1">
                    Jumlah
                  </label>
                  <input
                    type="number"
                    placeholder="Contoh: 50"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-850 p-3 rounded-lg text-xs text-white focus:outline-none focus:border-kickblue"
                    required
                  />
                </div>

                <div>
                  <label className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider block mb-1">
                    Harga per Unit
                  </label>
                  <input
                    type="number"
                    placeholder="Contoh: 120000"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-850 p-3 rounded-lg text-xs text-white focus:outline-none focus:border-kickblue"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider block mb-1">
                    Jenis Pembayaran
                  </label>
                  <select
                    value={paymentType}
                    onChange={(e) => setPaymentType(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-850 p-3 rounded-lg text-xs text-white focus:outline-none focus:border-kickblue"
                    required
                  >
                    <option value="cash">Tunai (Cash)</option>
                    <option value="top">Kredit (Term of Payment)</option>
                  </select>
                </div>

                {paymentType === "top" && (
                  <div>
                    <label className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider block mb-1">
                      Hari TOP (Jatuh Tempo)
                    </label>
                    <input
                      type="number"
                      placeholder="Contoh: 30"
                      value={topDays}
                      onChange={(e) => setTopDays(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-850 p-3 rounded-lg text-xs text-white focus:outline-none focus:border-kickblue"
                      required={paymentType === "top"}
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider block mb-1">
                  Detail Kebijakan Retur
                </label>
                <textarea
                  placeholder="Contoh: Ganti biji kopi yang rusak dalam waktu 7 hari"
                  value={returnPolicy}
                  onChange={(e) => setReturnPolicy(e.target.value)}
                  rows="2"
                  className="w-full bg-zinc-900 border border-zinc-850 p-3 rounded-lg text-xs text-white focus:outline-none focus:border-kickblue"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider block mb-1">
                    Tanggal Mulai
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-850 p-3 rounded-lg text-xs text-white focus:outline-none focus:border-kickblue"
                    required
                  />
                </div>

                <div>
                  <label className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider block mb-1">
                    Tanggal Berakhir
                  </label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-850 p-3 rounded-lg text-xs text-white focus:outline-none focus:border-kickblue"
                    required
                  />
                </div>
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
                  {editingContract ? "SIMPAN PERUBAHAN" : "BUAT KONTRAK"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PRINTABLE CONTRACT DOCUMENT MODAL */}
      {showDocModal && selectedContract && (
        <div className="fixed inset-0 bg-black/90 flex items-center justify-center p-4 z-50 overflow-y-auto print:p-0 print:bg-white print:static print:block animate-fadeIn">
          <div className="bg-[#0f0f12] border border-zinc-800 rounded-3xl p-8 max-w-2xl w-full text-zinc-100 shadow-2xl relative print:border-none print:bg-white print:text-black print:p-0 print:w-full print:shadow-none">
            {/* Close Button (Hidden on Print) */}
            <button
              onClick={() => setShowDocModal(false)}
              className="absolute top-4 right-4 text-zinc-500 hover:text-white print:hidden font-mono text-xs font-bold"
            >
              [TUTUP]
            </button>

            {/* Document Print Area */}
            <div id="print-area" className="font-serif text-sm leading-relaxed p-6 bg-white text-black rounded-2xl border border-zinc-200 print:p-0 print:border-none">
              {/* Document Header */}
              <div className="text-center border-b-2 border-black pb-4 mb-6">
                <h2 className="font-bold text-xl uppercase tracking-wide">KICK ROAST COFFEE</h2>
                <p className="text-[10px] tracking-widest text-zinc-500 uppercase mt-1">Kantor Pusat: Bandung, Jawa Barat, Indonesia</p>
                <h3 className="font-bold text-base mt-4 underline tracking-widest uppercase">SURAT PERJANJIAN KERJA SAMA PASOKAN KOPI</h3>
                <p className="text-xs font-mono text-zinc-500 mt-1">NOMOR PERJANJIAN: {selectedContract.contract_number}</p>
              </div>

              {/* Agreement Opening */}
              <p className="mb-4">
                Perjanjian Kerja Sama ini (selanjutnya disebut "Perjanjian") dibuat dan berlaku efektif mulai dari <strong>{selectedContract.start_date ? selectedContract.start_date.substring(0, 10) : "-"}</strong> sampai dengan <strong>{selectedContract.end_date ? selectedContract.end_date.substring(0, 10) : "-"}</strong>, oleh dan di antara:
              </p>

              <div className="ml-4 mb-4 space-y-2">
                <p>
                  1. <strong>KICK ROAST COFFEE</strong>, selanjutnya disebut sebagai <strong>"Pembeli"</strong>.
                </p>
                <p>
                  2. <strong>{selectedContract.vendor?.name || "Vendor Tidak Dikenal"}</strong>, beralamat di <em>{selectedContract.vendor?.address || "Alamat Supplier"}</em>, selanjutnya disebut sebagai <strong>"Pemasok"</strong>.
                </p>
              </div>

              <p className="mb-4">
                Kedua belah pihak sepakat untuk menjalin kerja sama bisnis mengenai pasokan barang kopi dengan ketentuan sebagai berikut:
              </p>

              {/* Contract Articles */}
              <div className="space-y-4 my-6">
                <div>
                  <h4 className="font-bold text-sm">PASAL 1: OBJEK PERJANJIAN</h4>
                  <p className="ml-4">
                    Pemasok wajib mengirimkan dan menjual kepada Pembeli, dan Pembeli wajib membeli bahan pasokan yang didefinisikan sebagai: <strong>{selectedContract.object_type}</strong>.
                  </p>
                </div>

                <div>
                  <h4 className="font-bold text-sm">PASAL 2: JUMLAH & PENGIRIMAN</h4>
                  <p className="ml-4">
                    Jumlah yang disepakati untuk siklus perjanjian ini adalah sebanyak <strong>{selectedContract.quantity} unit</strong>, untuk dikirimkan sesuai dengan jadwal yang disepakati oleh unit logistik kedua belah pihak.
                  </p>
                </div>

                <div>
                  <h4 className="font-bold text-sm">PASAL 3: HARGA & PEMBAYARAN</h4>
                  <p className="ml-4">
                    Harga pembelian per unit ditetapkan sebesar <strong>Rp {parseFloat(selectedContract.price).toLocaleString("id-ID")}</strong>, menghasilkan perkiraan nilai total perjanjian sebesar <strong>Rp {(selectedContract.quantity * selectedContract.price).toLocaleString("id-ID")}</strong>.
                    Pembayaran akan diselesaikan melalui ketentuan pembayaran <strong>{selectedContract.payment_type === "cash" ? "TUNAI" : "KREDIT (TOP)"}</strong>.
                    {selectedContract.payment_type === "top" && ` Ketentuan kredit (Term of Payment) ditetapkan jatuh tempo dalam waktu ${selectedContract.top_days} hari kalender.`}
                  </p>
                </div>

                <div>
                  <h4 className="font-bold text-sm">PASAL 4: KEBIJAKAN PENGEMBALIAN (RETUR)</h4>
                  <p className="ml-4">
                    Barang yang menunjukkan kemasan buruk atau kualitas yang rusak akan tunduk pada kebijakan berikut: <em>"{selectedContract.return_policy}"</em>.
                  </p>
                </div>
              </div>

              <p className="mb-8">
                DEMIKIAN Perjanjian ini ditandatangani dan dilaksanakan oleh kedua belah pihak pada tanggal mulai di atas.
              </p>

              {/* Signatures */}
              <div className="grid grid-cols-2 text-center mt-12 gap-8 font-serif">
                <div>
                  <p className="font-bold">PERWAKILAN PEMBELI</p>
                  <p className="text-zinc-400 text-xs italic mt-2">Direktur Kick Roast</p>
                  <div className="h-16"></div>
                  <p className="underline font-bold">Azizan Rizqan</p>
                  <p className="text-[10px] text-zinc-500">CEO, Kick Roast Coffee</p>
                </div>
                <div>
                  <p className="font-bold">PERWAKILAN PEMASOK</p>
                  <p className="text-zinc-400 text-xs italic mt-2">{selectedContract.vendor?.name}</p>
                  <div className="h-16"></div>
                  <p className="underline font-bold">{selectedContract.vendor?.name || "Perwakilan"}</p>
                  <p className="text-[10px] text-zinc-500">Perwakilan Mitra</p>
                </div>
              </div>
            </div>

            {/* Print Trigger Action Block (Hidden on print) */}
            <div className="flex gap-4 mt-6 pt-6 border-t border-zinc-900 print:hidden">
              <button
                type="button"
                onClick={() => setShowDocModal(false)}
                className="flex-1 border border-zinc-800 text-white font-semibold text-xs py-3.5 rounded-xl hover:bg-zinc-900 transition tracking-wider"
              >
                TUTUP DOKUMEN
              </button>
              <button
                type="button"
                onClick={handlePrint}
                className="flex-1 bg-kickyellow text-black font-bungee text-xs py-3.5 rounded-xl hover:bg-yellow-300 transition tracking-wider"
              >
                CETAK PERJANJIAN
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Global CSS Inject to support clean print styles */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #print-area, #print-area * {
            visibility: visible;
          }
          #print-area {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            border: none;
            background: white;
            color: black;
          }
        }
      `}</style>
    </DashboardLayout>
  );
}

export default ContractsPage;
