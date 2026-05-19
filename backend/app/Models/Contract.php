<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Contract extends Model
{
    use HasFactory;

    protected $fillable = [

        'vendor_id',

        'contract_number',

        'object_type',

        'quantity',

        'price',

        'payment_type',

        'top_days',

        'return_policy',

        'start_date',

        'end_date'
    ];

    public function vendor()
    {
        return $this->belongsTo(Vendor::class);
    }
}