<?php

namespace Database\Seeders;

// use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Users
        \App\Models\User::updateOrCreate(
            ['email' => 'admin@kickroast.com'],
            [
                'name' => 'Admin Kick Roast',
                'password' => \Illuminate\Support\Facades\Hash::make('password'),
                'role' => 'admin',
            ]
        );

        \App\Models\User::updateOrCreate(
            ['email' => 'cashier@kickroast.com'],
            [
                'name' => 'Cashier Kick Roast',
                'password' => \Illuminate\Support\Facades\Hash::make('password'),
                'role' => 'cashier',
            ]
        );

        // Vendors
        $roastery = \App\Models\Vendor::updateOrCreate(
            ['name' => 'Kick Roast Roastery'],
            ['phone' => '081122334455', 'address' => 'Bandung, Indonesia']
        );

        $matchaCo = \App\Models\Vendor::updateOrCreate(
            ['name' => 'Matcha Import Co'],
            ['phone' => '082233445566', 'address' => 'Kyoto, Japan']
        );

        $bakery = \App\Models\Vendor::updateOrCreate(
            ['name' => 'Bakery Central'],
            ['phone' => '083344556677', 'address' => 'Jakarta, Indonesia']
        );

        // Products
        \App\Models\Product::updateOrCreate(
            ['name' => 'Cold Brew Kick'],
            [
                'vendor_id' => $roastery->id,
                'stock' => 50,
                'buy_price' => 15000,
                'sell_price' => 25000,
            ]
        );

        \App\Models\Product::updateOrCreate(
            ['name' => 'Matcha Magic'],
            [
                'vendor_id' => $matchaCo->id,
                'stock' => 45,
                'buy_price' => 18000,
                'sell_price' => 28000,
            ]
        );

        \App\Models\Product::updateOrCreate(
            ['name' => 'Croissant Supreme'],
            [
                'vendor_id' => $bakery->id,
                'stock' => 30,
                'buy_price' => 12000,
                'sell_price' => 22000,
            ]
        );

        // Customers
        $walkIn = \App\Models\Customer::updateOrCreate(
            ['name' => 'Walk-in Customer'],
            ['phone' => '0000000000']
        );

        \App\Models\Customer::updateOrCreate(
            ['name' => 'Regular John'],
            ['phone' => '08123456789']
        );

        // Contracts
        \App\Models\Contract::updateOrCreate(
            ['contract_number' => 'CON-2026-001'],
            [
                'vendor_id' => $roastery->id,
                'object_type' => 'Coffee Beans',
                'quantity' => 1000,
                'price' => 120000,
                'payment_type' => 'top',
                'top_days' => 30,
                'return_policy' => 'Replace damaged beans',
                'start_date' => '2026-01-01',
                'end_date' => '2026-12-31',
            ]
        );
    }
}
