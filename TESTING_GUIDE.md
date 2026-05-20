# 🧪 Panduan Testing - Fitur Struk/Invoice

## 📋 Pre-requisites
- Backend Laravel sudah running
- Frontend React sudah running  
- Database sudah ter-migrate dengan `php artisan migrate`
- Ada data transaksi di database

## 🚀 Cara Testing

### Option 1: Testing dari DashboardPage
1. Login ke aplikasi
2. Pergi ke Dashboard (`/dashboard`)
3. Scroll ke section "Recent Transactions"
4. Klik tombol **"View"** di baris transaksi manapun
5. Modal struk akan muncul
6. Test fitur **Print** dan **PDF Export**

### Option 2: Testing dari TransactionsPage  
1. Login ke aplikasi
2. Pergi ke Transactions (`/transactions`)
3. Klik tab **"RIWAYAT TRANSAKSI"** (History)
4. Di tabel transaction history, klik tombol **"Struk"**
5. Modal struk akan muncul
6. Test fitur **Print** dan **PDF Export**

### Option 3: Testing Setelah Checkout Baru
1. Login ke aplikasi
2. Pergi ke Transactions
3. Pilih tab **"POS"**
4. Tambahkan item ke cart
5. Lakukan checkout dan pembayaran
6. Struk modal akan muncul otomatis
7. Test **Print** dan **PDF Export**

## ✅ Checklist Testing

### API Endpoint
- [ ] Test endpoint: `GET /api/receipts/1` (gunakan Postman/Thunder Client)
- [ ] Verify response format sesuai dokumentasi
- [ ] Test dengan transaction ID yang tidak ada (harus 404)

### Frontend Print Function
- [ ] Klik tombol "🖨️ PRINT"
- [ ] Browser print dialog muncul
- [ ] Preview menunjukkan layout struk yang benar
- [ ] Struk dapat diprint ke printer fisik atau PDF

### Frontend PDF Export Function
- [ ] Klik tombol "📥 PDF"
- [ ] File PDF otomatis ter-download dengan nama `struk-[INVOICE_NUMBER].pdf`
- [ ] Buka PDF dan verifikasi format & data lengkap

### Data Validation
- [ ] Invoice number terlihat di header struk
- [ ] Tanggal/waktu transaksi correct
- [ ] Nama customer terlihat (atau "Customer Umum (Walk-In)")
- [ ] Semua items di struk menampilkan: nama, qty, price, subtotal
- [ ] Total, Paid, dan Change calculations benar
- [ ] Business info (KICKROAST, address, phone) terlihat

### UI/UX Test
- [ ] Modal muncul dan layout responsive
- [ ] Close button (X) berfungsi
- [ ] Font dan styling profesional
- [ ] Print dan PDF buttons terlihat dengan jelas
- [ ] Loading state jika fetch data lambat

## 🐛 Troubleshooting

### Struk modal tidak muncul
- Pastikan API endpoint terdaftar di `routes/api.php`
- Cek console browser untuk error message
- Verifikasi authentication token valid

### API returns 404
- Verifikasi transaction ID ada di database
- Check ReceiptController path & namespace benar
- Clear Laravel cache dengan `php artisan cache:clear`

### PDF export tidak bekerja
- Pastikan html2pdf library sudah ter-load di `index.html`
- Check console browser untuk error
- Try di browser Chrome/Firefox terbaru

### Print tidak berfungsi
- Verifikasi CSS print styles di ReceiptModal component
- Test print function di browser console
- Coba browser lain

## 📊 Sample Test Data

Jika perlu data test, jalankan:
```bash
cd backend
php artisan migrate
php artisan db:seed  # Jika ada seeder
```

Atau create transaksi manual melalui POS interface.

## 📝 Test Report Template

Salin template ini untuk dokumentasi testing:

```
Date: [tanggal testing]
Tester: [nama]
Environment: 
- Backend: http://localhost:8000
- Frontend: http://localhost:5173

Test Cases:
- [ ] Dashboard View Receipt: PASS/FAIL
- [ ] History View Receipt: PASS/FAIL  
- [ ] New Transaction Receipt: PASS/FAIL
- [ ] Print Function: PASS/FAIL
- [ ] PDF Export: PASS/FAIL
- [ ] Data Validation: PASS/FAIL
- [ ] UI/UX: PASS/FAIL

Issues Found:
1. [issue description]
2. [issue description]

Notes:
[additional notes]
```

## 🎯 Expected Results

Semua test seharusnya PASS dengan:
✅ Struk modal muncul dengan data lengkap
✅ Print dialog berfungsi 
✅ PDF berhasil di-download
✅ Format struk profesional dan readable
✅ Tidak ada error di console
✅ Response time API cepat (<1 detik)
