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
        $customer = Customer::findOrFail($id);

        // Hapus transaksi, detail transaksi, dan retur yang berkaitan dengan pelanggan ini
        $transactions = \App\Models\Transaction::where('customer_id', $id)->get();
        foreach ($transactions as $tx) {
            \App\Models\ReturnItem::where('transaction_id', $tx->id)->delete();
            \App\Models\TransactionDetail::where('transaction_id', $tx->id)->delete();
            $tx->delete();
        }

        $customer->delete();

        return response()->json([
            'message' => 'Customer berhasil dihapus'
        ]);
    }
}