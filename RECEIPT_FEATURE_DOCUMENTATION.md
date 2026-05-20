# Fitur Struk/Invoice - Dokumentasi Implementasi

## 📋 Ringkasan Fitur
Sistem struk/invoice lengkap untuk setiap pembelian di Coffee POS System, dengan kemampuan print, export PDF, dan view dari history transaksi.

## ✅ Komponen yang Telah Diimplementasikan

### 1. Backend (Laravel)
- **File**: `app/Http/Controllers/API/ReceiptController.php`
- **Endpoint**: 
  - `GET /api/receipts/{id}` - Retrieve data struk berdasarkan transaction ID
  - Format response dengan data lengkap: invoice, items, customer, totals, dll

### 2. Frontend Component
- **File**: `src/components/ReceiptModal.jsx`
- **Features**:
  - Display struk dengan desain profesional
  - Print functionality (CSS print support)
  - Export PDF (menggunakan html2pdf library)
  - Format currency dan date otomatis

### 3. Custom Hook
- **File**: `src/hooks/useReceipt.js`
- **Functions**:
  - `fetchReceipt(transactionId)` - Fetch data struk dari API
  - `clearReceipt()` - Clear receipt data
  - State management untuk loading, error, receiptData

### 4. Integration
- **DashboardPage**: Tambah button "View" di recent transactions table
- **TransactionsPage**: 
  - Tombol "Struk" di transaction history
  - Unified receipt modal untuk new dan history receipts

### 5. Dependencies
- Added `html2pdf.js` library di `index.html` untuk PDF export

## 🔄 Alur Kerja

### Melihat Struk Pembelian Baru (Setelah Checkout)
1. User checkout → API creates transaction
2. Struk modal otomatis muncul
3. User bisa Print atau Export PDF

### Melihat Struk dari History
1. User ke halaman Dashboard atau Transactions
2. Klik tombol "View" atau "Struk" di transaction row
3. API fetch data struk berdasarkan transaction ID
4. Struk modal tampil dengan data lengkap
5. User bisa Print atau Export PDF

## 📝 API Response Format
```json
{
  "message": "Receipt data retrieved successfully",
  "data": {
    "invoice_number": "INV-1234567890",
    "transaction_date": "2024-01-15T10:30:00",
    "customer_name": "John Doe",
    "customer_phone": "081234567890",
    "items": [
      {
        "product_name": "Mocha Kick",
        "qty": 2,
        "price": 50000,
        "subtotal": 100000
      }
    ],
    "subtotal": 100000,
    "total": 100000,
    "paid": 100000,
    "change": 0,
    "payment_method": "cash",
    "business_name": "Coffee POS System",
    "business_address": "Jl. Coffee Street No. 123",
    "business_phone": "(123) 456-7890"
  }
}
```

## 🎨 Fitur Struk
- Format struk kecil (thermal printer friendly)
- Tampilan profesional dengan branding "KICKROAST"
- Detail items dengan qty, price, subtotal
- Informasi total, pembayaran, dan kembalian
- Tanggal dan waktu transaksi
- Nama dan nomor customer
- Metode pembayaran
- Footer dengan ucapan terima kasih dan social media

## 🖨️ Fitur Print & PDF
- **Print**: Gunakan browser print dialog (Ctrl+P atau Print button)
- **PDF Export**: Download struk sebagai file PDF dengan nama `struk-[INVOICE_NUMBER].pdf`
- Layout otomatis menyesuaikan untuk print

## 🚀 Testing
Untuk test fitur, pastikan:
1. Backend sudah running (`php artisan serve`)
2. Frontend sudah running (`npm run dev`)
3. Database sudah di-migrate dengan `php artisan migrate`
4. Ada data transaksi di database

Kemudian test endpoint:
```bash
curl -H "Authorization: Bearer [TOKEN]" \
  http://localhost:8000/api/receipts/1
```

## 📌 Catatan Implementasi
- API endpoint dilindungi dengan middleware auth:sanctum
- Receipt data generate on-the-fly dari transaction data (tidak disimpan terpisah)
- Component ReceiptModal reusable untuk berbagai use case
- Format mata uang dan tanggal sesuai locale Indonesia (id-ID)
