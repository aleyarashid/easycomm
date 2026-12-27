<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\{Cart, Coupon};

class CartController extends Controller
{
    public function index(Request $request)
    {
        $carts = Cart::with(['product', 'color', 'size.genderGroup'])
            ->where('user_id', $request->user()->id)
            ->get();

        $subTotal = $carts->sum(fn ($c) => $c->product->after_discount * $c->quantity);

        $couponCode = strtoupper(trim((string) $request->query('coupon_code', $request->session()->get('coupon_code', ''))));
        $discountAmount = 0;
        $couponMessage = null;
        $appliedCoupon = null;

        if ($couponCode !== '') {
            $coupon = Coupon::where('coupon_code', $couponCode)->first();
            if (!$coupon) {
                $couponMessage = 'Invalid coupon code.';
                $request->session()->forget('coupon_code');
            } elseif (now()->toDateString() > $coupon->validity) {
                $couponMessage = 'Coupon code has expired.';
                $request->session()->forget('coupon_code');
            } else {
                $appliedCoupon = $coupon;
                $request->session()->put('coupon_code', $coupon->coupon_code);
                $discountAmount = $coupon->type === 1
                    ? (int) round($subTotal * $coupon->discount / 100)
                    : min($subTotal, $coupon->discount);
            }
        }

        return Inertia::render('Cart/Index', [
            'carts' => $carts,
            'subTotal' => $subTotal,
            'couponCode' => $appliedCoupon?->coupon_code ?? '',
            'discountAmount' => $discountAmount,
            'couponMessage' => $couponMessage,
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'product_id' => ['required', 'exists:products,id'],
            'color_id' => ['required', 'exists:colors,id'],
            'size_id' => ['required', 'exists:sizes,id'],
            'quantity' => ['required', 'integer', 'min:1', 'max:99'],
        ]);

        $cart = Cart::where([
            'user_id' => $request->user()->id,
            'product_id' => $data['product_id'],
            'color_id' => $data['color_id'],
            'size_id' => $data['size_id'],
        ])->first();

        if ($cart) {
            $cart->increment('quantity', $data['quantity']);
        } else {
            Cart::create([...$data, 'user_id' => $request->user()->id]);
        }

        return back()->with('success', 'Item added to cart.');
    }

    public function update(Request $request, Cart $cart)
    {
        abort_unless($cart->user_id === $request->user()->id, 403);
        $data = $request->validate(['quantity' => ['required', 'integer', 'min:1', 'max:99']]);
        $cart->update(['quantity' => $data['quantity']]);
        return back()->with('success', 'Cart updated.');
    }

    public function destroy(Request $request, Cart $cart)
    {
        abort_unless($cart->user_id === $request->user()->id, 403);
        $cart->delete();
        return back()->with('info', 'Item removed.');
    }
}
