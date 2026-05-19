<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;

use Illuminate\Http\Request;

use App\Models\User;

use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    public function register(Request $request)
    {
        $user = User::create([

            'name' => $request->name,

            'email' => $request->email,

            'password' => Hash::make(
                $request->password
            ),

            'role' => $request->role
        ]);

        $token = $user->createToken(
            'auth_token'
        )->plainTextToken;

        return response()->json([

            'message' =>
                'Register berhasil',

            'token' =>
                $token,

            'user' =>
                $user
        ]);
    }

    public function login(Request $request)
    {
        $user = User::where(
            'email',
            $request->email
        )->first();

        if (!$user || !Hash::check(
            $request->password,
            $user->password
        )) {

            return response()->json([

                'message' =>
                    'Email atau password salah'

            ], 401);
        }

        $token = $user->createToken(
            'auth_token'
        )->plainTextToken;

        return response()->json([

            'message' =>
                'Login berhasil',

            'token' =>
                $token,

            'user' =>
                $user
        ]);
    }

    public function logout(Request $request)
    {
        $request->user()
            ->currentAccessToken()
            ->delete();

        return response()->json([

            'message' =>
                'Logout berhasil'
        ]);
    }
}