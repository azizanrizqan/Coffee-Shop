<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Contract;
use Illuminate\Http\Request;

class ContractController extends Controller
{
    public function index()
    {
        return Contract::with('vendor')->get();
    }

    public function store(Request $request)
    {
        $contract = Contract::create([

            'vendor_id' => $request->vendor_id,

            'contract_number' => $request->contract_number,

            'object_type' => $request->object_type,

            'quantity' => $request->quantity,

            'price' => $request->price,

            'payment_type' => $request->payment_type,

            'top_days' => $request->top_days,

            'return_policy' => $request->return_policy,

            'start_date' => $request->start_date,

            'end_date' => $request->end_date
        ]);

        return response()->json([
            'message' => 'Contract berhasil ditambahkan',
            'data' => $contract
        ]);
    }

    public function show(string $id)
    {
        return Contract::with('vendor')->findOrFail($id);
    }

    public function update(Request $request, string $id)
    {
        $contract = Contract::findOrFail($id);

        $contract->update($request->all());

        return response()->json([
            'message' => 'Contract berhasil diupdate',
            'data' => $contract
        ]);
    }

    public function destroy(string $id)
    {
        Contract::destroy($id);

        return response()->json([
            'message' => 'Contract berhasil dihapus'
        ]);
    }
}