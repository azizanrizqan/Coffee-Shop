import { createContext, useContext, useState, useEffect } from "react";

const NotificationContext = createContext();

export function useNotification() {
  return useContext(NotificationContext);
}

export function NotificationProvider({ children }) {
  // Alert Toast State
  const [toast, setToast] = useState({ show: false, message: "", type: "info" });
  
  // Confirm Modal State
  const [confirm, setConfirm] = useState({ show: false, message: "", onConfirm: null });

  // Auto-hide toast
  useEffect(() => {
    if (toast.show) {
      const timer = setTimeout(() => {
        setToast((prev) => ({ ...prev, show: false }));
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [toast.show]);

  const showAlert = (message, type = "success") => {
    setToast({ show: true, message, type });
  };

  const showConfirm = (message, onConfirmCallback) => {
    setConfirm({
      show: true,
      message,
      onConfirm: () => {
        if (onConfirmCallback) onConfirmCallback();
        setConfirm({ show: false, message: "", onConfirm: null });
      },
    });
  };

  const handleCancelConfirm = () => {
    setConfirm({ show: false, message: "", onConfirm: null });
  };

  return (
    <NotificationContext.Provider value={{ showAlert, showConfirm }}>
      {children}

      {/* TOAST ALERT OVERLAY */}
      {toast.show && (
        <div className="fixed bottom-6 right-6 z-50 animate-slideIn flex items-center gap-3 bg-[#0c0c0e]/95 border border-zinc-800 p-4 rounded-xl shadow-2xl backdrop-blur-md max-w-sm">
          {toast.type === "success" && (
            <div className="w-5 h-5 rounded-full bg-green-950 border border-green-800 flex items-center justify-center text-green-400 font-bold text-xs">
              ✓
            </div>
          )}
          {toast.type === "error" && (
            <div className="w-5 h-5 rounded-full bg-red-950 border border-red-800 flex items-center justify-center text-red-400 font-bold text-xs">
              ✗
            </div>
          )}
          {toast.type === "info" && (
            <div className="w-5 h-5 rounded-full bg-blue-950 border border-blue-800 flex items-center justify-center text-kickblue font-bold text-xs">
              !
            </div>
          )}
          <span className="text-xs text-zinc-200 font-medium tracking-wide">{toast.message}</span>
          
          <button
            onClick={() => setToast((prev) => ({ ...prev, show: false }))}
            className="text-zinc-500 hover:text-white text-xs font-mono ml-4"
          >
            [X]
          </button>
        </div>
      )}

      {/* CONFIRM MODAL OVERLAY */}
      {confirm.show && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-[#0b0b0d] border border-zinc-850 p-6 rounded-2xl max-w-sm w-full shadow-2xl text-center">
            <span className="font-bungee text-kickyellow text-xs tracking-widest block mb-2">KONFIRMASI TINDAKAN</span>
            <p className="text-zinc-300 text-xs leading-relaxed mb-6 font-medium">
              {confirm.message}
            </p>

            <div className="flex gap-3">
              <button
                onClick={handleCancelConfirm}
                className="flex-1 border border-zinc-800 text-white font-semibold text-xs py-3 rounded-lg hover:bg-zinc-900 transition tracking-wider"
              >
                BATAL
              </button>
              <button
                onClick={confirm.onConfirm}
                className="flex-1 bg-red-500 hover:bg-red-600 text-white font-semibold text-xs py-3 rounded-lg transition tracking-wider"
              >
                YA, LANJUTKAN
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes slideIn {
          from {
            transform: translateY(20px) scale(0.95);
            opacity: 0;
          }
          to {
            transform: translateY(0) scale(1);
            opacity: 1;
          }
        }
        .animate-slideIn {
          animation: slideIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
      `}</style>
    </NotificationContext.Provider>
  );
}
