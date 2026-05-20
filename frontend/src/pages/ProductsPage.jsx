import { useEffect, useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import api from "../api/axios";

import { useNotification } from "../context/NotificationContext";

function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const { showAlert, showConfirm } = useNotification();

  // Form fields
  const [name, setName] = useState("");
  const [vendorId, setVendorId] = useState("");
  const [stock, setStock] = useState("");
  const [buyPrice, setBuyPrice] = useState("");
  const [sellPrice, setSellPrice] = useState("");
  const [image, setImage] = useState("");
  const [imagePreview, setImagePreview] = useState("");

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result);
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const getProductsAndVendors = async () => {
    setLoading(true);
    try {
      const prodRes = await api.get("/products");
      setProducts(prodRes.data);
      const vendRes = await api.get("/vendors");
      setVendors(vendRes.data);
    } catch (error) {
      console.error("Error loading products/vendors:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getProductsAndVendors();
  }, []);

  const handleOpenAdd = () => {
    setEditingProduct(null);
    setName("");
    setImage("");
    setImagePreview("");
    setVendorId(vendors[0]?.id || "");
    setStock("");
    setBuyPrice("");
    setSellPrice("");
    setShowModal(true);
  };

  const handleOpenEdit = (product) => {
    setEditingProduct(product);
    setName(product.name);
    setImage(product.image || "");
    setImagePreview(product.image ? `http://127.0.0.1:8000${product.image}` : "");
    setVendorId(product.vendor_id);
    setStock(product.stock);
    setBuyPrice(product.buy_price);
    setSellPrice(product.sell_price);
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        name,
        vendor_id: parseInt(vendorId),
        image,
        stock: parseInt(stock),
        buy_price: parseFloat(buyPrice),
        sell_price: parseFloat(sellPrice),
      };

      if (editingProduct) {
        await api.put(`/products/${editingProduct.id}`, payload);
        showAlert("Produk berhasil diperbarui", "success");
      } else {
        await api.post("/products", payload);
        showAlert("Produk berhasil ditambahkan", "success");
      }
      setShowModal(false);
      getProductsAndVendors();
    } catch (error) {
      showAlert(error.response?.data?.message || "Operasi gagal", "error");
    }
  };

  const handleDelete = (id) => {
    showConfirm("Apakah Anda yakin ingin menghapus produk ini?", async () => {
      try {
        await api.delete(`/products/${id}`);
        showAlert("Produk berhasil dihapus", "success");
        getProductsAndVendors();
      } catch (error) {
        showAlert("Gagal menghapus produk. Periksa hubungan transaksi.", "error");
      }
    });
  };

  return (
    <DashboardLayout>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Produk</h1>
          <p className="text-zinc-500 text-sm mt-1">Kelola item kafe, tingkat stok, dan harga</p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="bg-kickblue hover:bg-sky-400 text-black font-semibold text-xs px-4 py-2.5 rounded-lg transition duration-200 tracking-wider flex items-center gap-2"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          TAMBAH PRODUK
        </button>
      </div>

      {loading ? (
        <div className="text-center py-12 text-zinc-500">Memuat produk...</div>
      ) : (
        <div className="bg-[#0b0b0d] border border-zinc-900 rounded-xl overflow-hidden shadow-xl">
          <table className="w-full text-sm">
            <thead className="bg-[#0e0e11] border-b border-zinc-900 text-zinc-400 text-xs font-semibold uppercase tracking-wider">
              <tr>
                <th className="p-4 text-left">Nama</th>
                <th className="p-4 text-left">Vendor</th>
                <th className="p-4 text-center">Stok</th>
                <th className="p-4 text-right">Harga Beli</th>
                <th className="p-4 text-right">Harga Jual</th>
                <th className="p-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-900 text-zinc-300">
              {products.length === 0 ? (
                <tr>
                  <td colSpan="6" className="p-8 text-center text-zinc-500">
                    Produk tidak ditemukan. Tambahkan beberapa produk untuk memulai.
                  </td>
                </tr>
              ) : (
                products.map((product) => (
                  <tr key={product.id} className="hover:bg-zinc-900/30 transition">
                    <td className="p-4 flex items-center gap-3">
                      {product.image ? (
                        <img
                          src={`http://127.0.0.1:8000${product.image}`}
                          alt={product.name}
                          className="w-10 h-10 object-cover rounded-lg border border-zinc-850"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-lg border border-zinc-850 bg-zinc-900 flex items-center justify-center text-[10px] text-zinc-500 font-bold shrink-0">
                          KOPI
                        </div>
                      )}
                      <span className="font-semibold text-white">{product.name}</span>
                    </td>
                    <td className="p-4 text-zinc-400">{product.vendor?.name || "Vendor Tidak Dikenal"}</td>
                    <td className="p-4 text-center">
                      <span className={`px-2 py-0.5 rounded text-xs font-mono font-semibold ${
                        product.stock > 10 ? "text-green-400 bg-green-950/30" : "text-red-400 bg-red-950/30"
                      }`}>
                        {product.stock} unit
                      </span>
                    </td>
                    <td className="p-4 text-right font-mono">Rp {parseFloat(product.buy_price).toLocaleString("id-ID")}</td>
                    <td className="p-4 text-right font-mono text-kickyellow font-semibold">
                      Rp {parseFloat(product.sell_price).toLocaleString("id-ID")}
                    </td>
                    <td className="p-4 text-center flex justify-center gap-3">
                      <button
                        onClick={() => handleOpenEdit(product)}
                        className="text-kickyellow hover:text-yellow-300 p-1 text-xs font-semibold uppercase tracking-wider transition"
                      >
                        Ubah
                      </button>
                      <button
                        onClick={() => handleDelete(product.id)}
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
              {editingProduct ? "Ubah Detail Produk" : "Tambah Produk Baru"}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider block mb-1">
                  Nama Produk
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Espresso Kick"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-850 p-3 rounded-lg text-xs text-white focus:outline-none focus:border-kickblue"
                  required
                />
              </div>

              <div>
                <label className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider block mb-1">
                  Foto Produk
                </label>
                <div className="flex items-center gap-4">
                  {imagePreview ? (
                    <div className="relative w-16 h-16 rounded-xl overflow-hidden border border-zinc-800 group">
                      <img src={imagePreview} className="w-full h-full object-cover" alt="Pratinjau" />
                      <button
                        type="button"
                        onClick={() => {
                          setImage("");
                          setImagePreview("");
                        }}
                        className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center text-red-500 text-xs font-bold transition"
                      >
                        Hapus
                      </button>
                    </div>
                  ) : (
                    <div className="w-16 h-16 rounded-xl border border-dashed border-zinc-800 flex items-center justify-center text-[10px] text-zinc-600 font-medium">
                      No Photo
                    </div>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="text-xs text-zinc-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-zinc-900 file:text-white hover:file:bg-zinc-800 cursor-pointer"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider block mb-1">
                  Vendor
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

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider block mb-1">
                    Stok
                  </label>
                  <input
                    type="number"
                    placeholder="Contoh: 50"
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-850 p-3 rounded-lg text-xs text-white focus:outline-none focus:border-kickblue"
                    required
                  />
                </div>

                <div>
                  <label className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider block mb-1">
                    Harga Beli (Rp)
                  </label>
                  <input
                    type="number"
                    placeholder="Contoh: 15000"
                    value={buyPrice}
                    onChange={(e) => setBuyPrice(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-850 p-3 rounded-lg text-xs text-white focus:outline-none focus:border-kickblue"
                    required
                  />
                </div>

                <div>
                  <label className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider block mb-1">
                    Harga Jual (Rp)
                  </label>
                  <input
                    type="number"
                    placeholder="Contoh: 25000"
                    value={sellPrice}
                    onChange={(e) => setSellPrice(e.target.value)}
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
                  {editingProduct ? "SIMPAN PERUBAHAN" : "TAMBAH PRODUK"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

export default ProductsPage;