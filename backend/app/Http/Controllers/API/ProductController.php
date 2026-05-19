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
        $product = Product::create([

            'vendor_id' => $request->vendor_id,

            'name' => $request->name,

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

        $product->update([

            'vendor_id' => $request->vendor_id,

            'name' => $request->name,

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
        Product::destroy($id);

        return response()->json([
            'message' => 'Product berhasil dihapus'
        ]);
    }
}