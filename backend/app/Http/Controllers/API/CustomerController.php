<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Customer;
use Illuminate\Http\Request;

class CustomerController extends Controller
{
    public function index()
    {
        return Customer::all();
    }

    public function store(Request $request)
    {
        $customer = Customer::create([

            'name' => $request->name,

            'phone' => $request->phone
        ]);

        return response()->json([
            'message' => 'Customer berhasil ditambahkan',
            'data' => $customer
        ]);
    }

    public function show(string $id)
    {
        return Customer::findOrFail($id);
    }

    public function update(Request $request, string $id)
    {
        $customer = Customer::findOrFail($id);

        $customer->update([

            'name' => $request->name,

            'phone' => $request->phone
        ]);

        return response()->json([
            'message' => 'Customer berhasil diupdate',
            'data' => $customer
        ]);
    }

    public function destroy(string $id)
    {
        Customer::destroy($id);

        return response()->json([
            'message' => 'Customer berhasil dihapus'
        ]);
    }
}