<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Vendor;
use Illuminate\Http\Request;

class VendorController extends Controller
{
    public function index()
    {
        return Vendor::all();
    }

    public function store(Request $request)
    {
        $vendor = Vendor::create([
            'name' => $request->name,
            'phone' => $request->phone,
            'address' => $request->address,
        ]);

        return response()->json([
            'message' => 'Vendor berhasil ditambahkan',
            'data' => $vendor
        ]);
    }

    public function show(string $id)
    {
        return Vendor::findOrFail($id);
    }

    public function update(Request $request, string $id)
    {
        $vendor = Vendor::findOrFail($id);

        $vendor->update([
            'name' => $request->name,
            'phone' => $request->phone,
            'address' => $request->address,
        ]);

        return response()->json([
            'message' => 'Vendor berhasil diupdate',
            'data' => $vendor
        ]);
    }

    public function destroy(string $id)
    {
        $vendor = Vendor::findOrFail($id);

        // 1. Hapus semua kontrak vendor ini
        \App\Models\Contract::where('vendor_id', $id)->delete();

        // 2. Hapus semua produk vendor ini beserta relasi transaksinya
        $products = \App\Models\Product::where('vendor_id', $id)->get();
        foreach ($products as $product) {
            \App\Models\ReturnItem::where('product_id', $product->id)->delete();

            $details = \App\Models\TransactionDetail::where('product_id', $product->id)->get();
            foreach ($details as $detail) {
                $transactionId = $detail->transaction_id;
                $detail->delete();

                if (\App\Models\TransactionDetail::where('transaction_id', $transactionId)->count() === 0) {
                    \App\Models\Transaction::where('id', $transactionId)->delete();
                }
            }
            $product->delete();
        }

        $vendor->delete();

        return response()->json([
            'message' => 'Vendor berhasil dihapus'
        ]);
    }
}