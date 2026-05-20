import { useEffect, useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import api from "../api/axios";

import { useNotification } from "../context/NotificationContext";

function VendorsPage() {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingVendor, setEditingVendor] = useState(null);
  const { showAlert, showConfirm } = useNotification();
  
  // Form fields
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");

  const getVendors = async () => {
    setLoading(true);
    try {
      const response = await api.get("/vendors");
      setVendors(response.data);
    } catch (error) {
      console.error("Error fetching vendors:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getVendors();
  }, []);

  const handleOpenAdd = () => {
    setEditingVendor(null);
    setName("");
    setPhone("");
    setAddress("");
    setShowModal(true);
  };

  const handleOpenEdit = (vendor) => {
    setEditingVendor(vendor);
    setName(vendor.name);
    setPhone(vendor.phone);
    setAddress(vendor.address);
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { name, phone, address };
      if (editingVendor) {
        await api.put(`/vendors/${editingVendor.id}`, payload);
        showAlert("Vendor berhasil diperbarui", "success");
      } else {
        await api.post("/vendors", payload);
        showAlert("Vendor berhasil ditambahkan", "success");
      }
      setShowModal(false);
      getVendors();
    } catch (error) {
      showAlert(error.response?.data?.message || "Operasi gagal", "error");
    }
  };

  const handleDelete = (id) => {
    showConfirm("Apakah Anda yakin ingin menghapus vendor ini?", async () => {
      try {
        await api.delete(`/vendors/${id}`);
        showAlert("Vendor berhasil dihapus", "success");
        getVendors();
      } catch (error) {
        showAlert("Gagal menghapus vendor. Periksa apakah mereka memiliki produk aktif.", "error");
      }
    });
  };

  return (
    <DashboardLayout>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Vendor / Supplier</h1>
          <p className="text-zinc-500 text-sm mt-1">Kelola pemasok biji kopi dan mitra lainnya</p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="bg-kickblue hover:bg-sky-400 text-black font-semibold text-xs px-4 py-2.5 rounded-lg transition duration-200 tracking-wider flex items-center gap-2"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          TAMBAH VENDOR
        </button>
      </div>

      {loading ? (
        <div className="text-center py-12 text-zinc-500">Memuat vendor...</div>
      ) : (
        <div className="bg-[#0b0b0d] border border-zinc-900 rounded-xl overflow-hidden shadow-xl">
          <table className="w-full text-sm">
            <thead className="bg-[#0e0e11] border-b border-zinc-900 text-zinc-400 text-xs font-semibold uppercase tracking-wider">
              <tr>
                <th className="p-4 text-left">Nama</th>
                <th className="p-4 text-left">Telepon</th>
                <th className="p-4 text-left">Alamat</th>
                <th className="p-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-900 text-zinc-300">
              {vendors.length === 0 ? (
                <tr>
                  <td colSpan="4" className="p-8 text-center text-zinc-500">
                    Vendor tidak ditemukan. Tambahkan beberapa vendor untuk memulai.
                  </td>
                </tr>
              ) : (
                vendors.map((vendor) => (
                  <tr key={vendor.id} className="hover:bg-zinc-900/30 transition">
                    <td className="p-4 font-semibold text-white">{vendor.name}</td>
                    <td className="p-4">{vendor.phone}</td>
                    <td className="p-4">{vendor.address}</td>
                    <td className="p-4 text-center flex justify-center gap-3">
                      <button
                        onClick={() => handleOpenEdit(vendor)}
                        className="text-kickyellow hover:text-yellow-300 p-1 text-xs font-semibold uppercase tracking-wider transition"
                      >
                        Ubah
                      </button>
                      <button
                        onClick={() => handleDelete(vendor.id)}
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
              {editingVendor ? "Ubah Detail Vendor" : "Daftarkan Vendor Baru"}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider block mb-1">
                  Nama Vendor
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Supplier Biji Arabika"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-850 p-3 rounded-lg text-xs text-white focus:outline-none focus:border-kickblue"
                  required
                />
              </div>

              <div>
                <label className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider block mb-1">
                  Nomor Telepon
                </label>
                <input
                  type="text"
                  placeholder="Contoh: 0812345678"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-850 p-3 rounded-lg text-xs text-white focus:outline-none focus:border-kickblue"
                  required
                />
              </div>

              <div>
                <label className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider block mb-1">
                  Alamat
                </label>
                <textarea
                  placeholder="Contoh: Bandung, Indonesia"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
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
                  {editingVendor ? "SIMPAN PERUBAHAN" : "TAMBAH VENDOR"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

export default VendorsPage;
