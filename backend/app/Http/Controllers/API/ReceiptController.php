<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Transaction;
use Illuminate\Http\Request;
use Carbon\Carbon;

class ReceiptController extends Controller
{
    /**
     * Get receipt data for a specific transaction
     */
    public function show(string $id)
    {
        try {
            $transaction = Transaction::with([
                'customer',
                'details.product'
            ])->findOrFail($id);

            // Format transaction date safely
            $transactionDate = $transaction->transaction_date ?? $transaction->created_at;
            if ($transactionDate) {
                $transactionDate = \Carbon\Carbon::parse($transactionDate)->format('d/m/Y H:i');
            } else {
                $transactionDate = date('d/m/Y H:i');
            }

            // Get items with safe null checking
            $items = [];
            if ($transaction->details && $transaction->details->count() > 0) {
                $items = $transaction->details->map(function ($detail) {
                    return [
                        'product_name' => $detail->product ? $detail->product->name : 'Unknown Product',
                        'qty' => $detail->qty ?? 0,
                        'price' => $detail->price ?? 0,
                        'subtotal' => $detail->subtotal ?? 0
                    ];
                })->toArray();
            }

            $receiptData = [
                'invoice_number' => $transaction->invoice_number ?? 'INV-' . $transaction->id,
                'transaction_date' => $transactionDate,
                'customer_name' => $transaction->customer ? $transaction->customer->name : 'Customer Umum (Walk-In)',
                'customer_phone' => $transaction->customer ? ($transaction->customer->phone ?? '-') : '-',
                'items' => $items,
                'subtotal' => $transaction->details ? $transaction->details->sum('subtotal') : $transaction->total,
                'total' => $transaction->total ?? 0,
                'paid' => $transaction->paid ?? 0,
                'change' => $transaction->change ?? 0,
                'payment_method' => ucfirst($transaction->payment_method ?? 'cash'),
                'business_name' => 'Coffee POS System',
                'business_address' => 'Jl. Coffee Street No. 123',
                'business_phone' => '(123) 456-7890',
            ];

            return response()->json([
                'message' => 'Receipt data retrieved successfully',
                'data' => $receiptData
            ]);

        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'message' => 'Transaksi tidak ditemukan',
                'error' => 'Transaction ID ' . $id . ' tidak ada di database'
            ], 404);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Gagal mengambil data struk',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Print receipt (for thermal printer or web printing)
     */
    public function print(string $id)
    {
        try {
            $transaction = Transaction::with([
                'customer',
                'details.product'
            ])->findOrFail($id);

            return view('receipt.print', compact('transaction'));

        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Receipt not found'
            ], 404);
        }
    }
}
