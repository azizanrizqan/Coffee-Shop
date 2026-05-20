import React from "react";

function ReceiptModal({ receiptData, onClose, transactionData }) {
  const data = receiptData || transactionData;
  
  if (!data) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = async () => {
    try {
      const html2pdf = window.html2pdf;
      if (!html2pdf) {
        alert("Silakan tunggu library PDF sedang dimuat...");
        return;
      }

      const element = document.getElementById("receipt-content");
      const options = {
        margin: 5,
        filename: `struk-${data.invoice_number}.pdf`,
        image: { type: "png", quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: "mm", format: "a6", orientation: "portrait" },
      };

      html2pdf().set(options).from(element).save();
    } catch (error) {
      console.error("Error generating PDF:", error);
      alert("Gagal membuat PDF");
    }
  };

  // Format currency
  const formatCurrency = (value) => {
    return parseFloat(value).toLocaleString("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    });
  };

  // Format date
  const formatDate = (date) => {
    return new Date(date).toLocaleString("id-ID", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  return (
    <div className="fixed inset-0 bg-black/85 flex items-center justify-center p-4 z-50 animate-fadeIn">
      <div className="bg-white text-black p-6 rounded-3xl w-full max-w-sm font-mono shadow-2xl relative border-4 border-black">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-zinc-400 hover:text-black font-sans font-bold text-2xl"
        >
          ✕
        </button>

        <div id="receipt-content" className="print:p-0">
          {/* Header */}
          <div className="text-center border-b-2 border-dashed border-zinc-300 pb-4 mb-4 select-none">
            <h3 className="font-luckiest text-blue-600 tracking-wide text-2xl leading-none">
              KICKROAST
            </h3>
            <p className="text-[10px] text-zinc-600 mt-1 font-bold">
              KAFE KASIR POS STRUK
            </p>
            <p className="text-[9px] text-zinc-400 mt-0.5 font-bold">
              INVOICE: {data.invoice_number || "N/A"}
            </p>
          </div>

          {/* Transaction Info */}
          <div className="text-xs space-y-1 border-b border-dashed border-zinc-300 pb-4 mb-4">
            <div className="flex justify-between">
              <span>Tanggal:</span>
              <span>
                {data.transaction_date
                  ? formatDate(data.transaction_date)
                  : "N/A"}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Pelanggan:</span>
              <span className="font-bold">
                {data.customer_name || "Customer Umum (Walk-In)"}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Metode Bayar:</span>
              <span className="uppercase font-bold">
                {data.payment_method || "N/A"}
              </span>
            </div>
          </div>

          {/* Items */}
          <div className="text-xs space-y-2 border-b border-dashed border-zinc-300 pb-4 mb-4">
            {data.items && data.items.length > 0 ? (
              data.items.map((item, idx) => (
                <div key={idx} className="flex justify-between items-start">
                  <div>
                    <span className="block font-bold">
                      {item.product_name || item.name || "Item"}
                    </span>
                    <span className="text-[10px] text-zinc-500">
                      {item.qty} x {formatCurrency(item.price)}
                    </span>
                  </div>
                  <span className="font-bold">
                    {formatCurrency(item.subtotal)}
                  </span>
                </div>
              ))
            ) : data.details && data.details.length > 0 ? (
              data.details.map((detail, idx) => (
                <div key={idx} className="flex justify-between items-start">
                  <div>
                    <span className="block font-bold">
                      {detail.product?.name || detail.product_name}
                    </span>
                    <span className="text-[10px] text-zinc-500">
                      {detail.qty} x {formatCurrency(detail.price)}
                    </span>
                  </div>
                  <span className="font-bold">
                    {formatCurrency(detail.subtotal)}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-zinc-500">Tidak ada item</p>
            )}
          </div>

          {/* Totals */}
          <div className="text-xs space-y-1.5">
            <div className="flex justify-between font-bold text-sm">
              <span>TOTAL AKHIR:</span>
              <span>{formatCurrency(data.total)}</span>
            </div>
            <div className="flex justify-between text-zinc-600">
              <span>UANG DIBAYAR:</span>
              <span>{formatCurrency(data.paid)}</span>
            </div>
            <div className="flex justify-between text-green-600 font-bold border-t border-zinc-200 pt-1.5">
              <span>KEMBALIAN:</span>
              <span>{formatCurrency(data.change)}</span>
            </div>
          </div>

          {/* Footer */}
          <div className="text-center text-[10px] text-zinc-400 mt-8 border-t border-dashed border-zinc-200 pt-4 select-none">
            Terima kasih telah berkunjung!
            <br />
            Kunjungi instagram kami @kickroast.coffee
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 flex gap-2 print:hidden">
          <button
            onClick={handlePrint}
            className="flex-1 bg-blue-600 text-white py-2 px-3 rounded-lg font-sans font-bold text-sm hover:bg-blue-700 transition"
          >
            🖨️ PRINT
          </button>
          <button
            onClick={handleDownloadPDF}
            className="flex-1 bg-red-600 text-white py-2 px-3 rounded-lg font-sans font-bold text-sm hover:bg-red-700 transition"
          >
            📥 PDF
          </button>
        </div>
      </div>
    </div>
  );
}

export default ReceiptModal;
