<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Product extends Model
{
    use HasFactory;

    protected $fillable = [
        'vendor_id',
        'name',
        'image',
        'stock',
        'buy_price',
        'sell_price',
    ];

    public function vendor()
    {
        return $this->belongsTo(Vendor::class);
    }

    public function transactionDetails()
    {
        return $this->hasMany(TransactionDetail::class);
    }

    public function returnItems()
    {
        return $this->hasMany(ReturnItem::class);
    }
}
