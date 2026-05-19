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
        Vendor::destroy($id);

        return response()->json([
            'message' => 'Vendor berhasil dihapus'
        ]);
    }
}