<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Vendor extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'phone',
        'address',
    ];

    public function products()
    {
        return $this->hasMany(Product::class);
    }

    public function contracts()
    {
        return $this->hasMany(Contract::class);
    }
}
