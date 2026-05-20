<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    public function index()
    {
        return Product::with('vendor')->get();
    }

    public function store(Request $request)
    {
        $imagePath = null;
        if ($request->hasFile('image')) {
            $imagePath = $request->file('image')->store('products', 'public');
            $imagePath = '/storage/' . $imagePath;
        } elseif ($request->image) {
            if (preg_match('/^data:image\/(\w+);base64,/', $request->image, $type)) {
                $data = substr($request->image, strpos($request->image, ',') + 1);
                $type = strtolower($type[1]);
                if (in_array($type, ['jpg', 'jpeg', 'gif', 'png'])) {
                    $data = str_replace(' ', '+', $data);
                    $data = base64_decode($data);
                    if ($data !== false) {
                        $fileName = 'products/' . uniqid() . '.' . $type;
                        \Storage::disk('public')->put($fileName, $data);
                        $imagePath = '/storage/' . $fileName;
                    }
                }
            } else {
                $imagePath = $request->image;
            }
        }

        $product = Product::create([
            'vendor_id' => $request->vendor_id,
            'name' => $request->name,
            'image' => $imagePath,
            'stock' => $request->stock,
            'buy_price' => $request->buy_price,
            'sell_price' => $request->sell_price,
        ]);

        return response()->json([
            'message' => 'Product berhasil ditambahkan',
            'data' => $product
        ]);
    }

    public function show(string $id)
    {
        return Product::with('vendor')->findOrFail($id);
    }

    public function update(Request $request, string $id)
    {
        $product = Product::findOrFail($id);

        $imagePath = $product->image;
        if ($request->hasFile('image')) {
            $imagePath = $request->file('image')->store('products', 'public');
            $imagePath = '/storage/' . $imagePath;
        } elseif ($request->has('image')) {
            $imgInput = $request->image;
            if ($imgInput === null || $imgInput === '') {
                $imagePath = null;
            } elseif (preg_match('/^data:image\/(\w+);base64,/', $imgInput, $type)) {
                $data = substr($imgInput, strpos($imgInput, ',') + 1);
                $type = strtolower($type[1]);
                if (in_array($type, ['jpg', 'jpeg', 'gif', 'png'])) {
                    $data = str_replace(' ', '+', $data);
                    $data = base64_decode($data);
                    if ($data !== false) {
                        $fileName = 'products/' . uniqid() . '.' . $type;
                        \Storage::disk('public')->put($fileName, $data);
                        $imagePath = '/storage/' . $fileName;
                    }
                }
            } else {
                $imagePath = $imgInput;
            }
        }

        $product->update([
            'vendor_id' => $request->vendor_id,
            'name' => $request->name,
            'image' => $imagePath,
            'stock' => $request->stock,
            'buy_price' => $request->buy_price,
            'sell_price' => $request->sell_price,
        ]);

        return response()->json([
            'message' => 'Product berhasil diupdate',
            'data' => $product
        ]);
    }

    public function destroy(string $id)
    {
        $product = Product::findOrFail($id);

        // 1. Hapus retur barang yang berkaitan dengan produk ini
        \App\Models\ReturnItem::where('product_id', $id)->delete();

        // 2. Hapus detail transaksi yang berkaitan dengan produk ini
        $details = \App\Models\TransactionDetail::where('product_id', $id)->get();
        foreach ($details as $detail) {
            $transactionId = $detail->transaction_id;
            $detail->delete();

            // Jika transaksi tersebut tidak memiliki detail produk lain lagi, hapus transaksinya juga
            if (\App\Models\TransactionDetail::where('transaction_id', $transactionId)->count() === 0) {
                \App\Models\Transaction::where('id', $transactionId)->delete();
            }
        }

        // 3. Hapus produk
        $product->delete();

        return response()->json([
            'message' => 'Product berhasil dihapus'
        ]);
    }
}