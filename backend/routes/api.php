<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\API\VendorController;
use App\Http\Controllers\API\ProductController;
use App\Http\Controllers\API\CustomerController;
use App\Http\Controllers\API\ContractController;
use App\Http\Controllers\API\TransactionController;
use App\Http\Controllers\API\ReturnItemController;
use App\Http\Controllers\API\AuthController;
use App\Http\Controllers\API\ReceiptController;    

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

Route::post('register', [AuthController::class, 'register']);
Route::post('login', [AuthController::class, 'login']);

// Public product list and guest orders for landing page
Route::get('products', [ProductController::class, 'index']);
Route::get('products/{product}', [ProductController::class, 'show']);
Route::post('public-orders', [TransactionController::class, 'store']);

// Protected cashier/admin routes
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', function (Request $request) {
        return $request->user();
    });
    
    Route::post('logout', [AuthController::class, 'logout']);

    Route::apiResource('vendors', VendorController::class);
    Route::apiResource('products', ProductController::class)->except(['index', 'show']);
    Route::apiResource('customers', CustomerController::class);
    Route::apiResource('contracts', ContractController::class);
    
    Route::post('transactions', [TransactionController::class, 'store']);
    Route::get('transactions', [TransactionController::class, 'index']);
    
    Route::get('receipts/{id}', [ReceiptController::class, 'show']);
    
    Route::post('return-items', [ReturnItemController::class, 'store']);
    Route::get('return-items', [ReturnItemController::class, 'index']);
});