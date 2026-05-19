<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;

use Illuminate\Http\Request;

use App\Models\Transaction;
use App\Models\TransactionDetail;
use App\Models\Product;

use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class TransactionController extends Controller
{
    public function index()
    {
        return Transaction::with([
            'customer',
            'details.product'
        ])->latest()->get();
    }

    public function store(Request $request)
    {
        DB::beginTransaction();

        try {

            $total = 0;

            foreach ($request->items as $item) {

            $product = Product::findOrFail(
                $item['product_id']
            );

            if ($item['qty'] > $product->stock) {

                return response()->json([

                    'message' =>
                        'Stock produk tidak cukup'

                ], 400);
            }

            $subtotal =
                $item['qty'] * $item['price'];

            $total += $subtotal;
             }
            if ($request->paid < $total) {

            return response()->json([

            'message' =>
                'Pembayaran kurang'

            ], 400);
            }

            $transaction = Transaction::create([

                'customer_id' => $request->customer_id,

                'invoice_number' =>
                    'INV-' . time(),

                'transaction_date' =>
                    Carbon::now(),

                'total' => $total,

                'paid' => $request->paid,

                'change' =>
                    $request->paid - $total,

                'payment_method' =>
                    $request->payment_method
            ]);

            foreach ($request->items as $item) {

                $subtotal =
                    $item['qty'] * $item['price'];

                TransactionDetail::create([

                    'transaction_id' =>
                        $transaction->id,

                    'product_id' =>
                        $item['product_id'],

                    'qty' =>
                        $item['qty'],

                    'price' =>
                        $item['price'],

                    'subtotal' =>
                        $subtotal
                ]);

                $product = Product::findOrFail(
                    $item['product_id']
                );

                $product->stock =
                    $product->stock - $item['qty'];

                $product->save();
            }

            DB::commit();

            return response()->json([

                'message' =>
                    'Transaction berhasil',

                'data' =>
                    $transaction->load(
                        'details.product'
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