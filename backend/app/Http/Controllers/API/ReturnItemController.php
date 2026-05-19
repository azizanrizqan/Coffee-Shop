<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;

use Illuminate\Http\Request;

use App\Models\ReturnItem;
use App\Models\Product;
use App\Models\TransactionDetail;

use Illuminate\Support\Facades\DB;

class ReturnItemController extends Controller
{
    public function index()
    {
        return ReturnItem::with([
            'transaction',
            'product'
        ])->latest()->get();
    }

    public function store(Request $request)
    {
        DB::beginTransaction();

        try {
            $transactionDetail = TransactionDetail::where(

                'transaction_id',
                $request->transaction_id

            )->where(

                'product_id',
                $request->product_id

            )->first();

            if (!$transactionDetail) {

                return response()->json([

                    'message' =>
                        'Product tidak ada di transaksi'

                ], 400);
            }

            $totalReturned = ReturnItem::where(

                'transaction_id',
                $request->transaction_id

            )->where(

                'product_id',
                $request->product_id

            )->sum('qty');

            $maxReturn =
                $transactionDetail->qty - $totalReturned;

            if ($request->qty > $maxReturn) {

                return response()->json([

                    'message' =>
                        'Qty return melebihi pembelian'

                ], 400);
            }

            $return = ReturnItem::create([

                'transaction_id' =>
                    $request->transaction_id,

                'product_id' =>
                    $request->product_id,

                'qty' =>
                    $request->qty,

                'reason' =>
                    $request->reason
            ]);

            $product = Product::findOrFail(
                $request->product_id
            );

            $product->stock =
                $product->stock + $request->qty;

            $product->save();

            DB::commit();

            return response()->json([

                'message' =>
                    'Return item berhasil',

                'data' =>
                    $return->load(
                        'transaction',
                        'product'
                    )
            ]);

        } catch (\Exception $e) {

            DB::rollback();

            return response()->json([

                'message' => $e->getMessage()

            ], 500);
        }
    }
}