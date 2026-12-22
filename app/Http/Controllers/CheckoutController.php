<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use App\Models\{Billing, Cart, City, Country, Coupon, Inventory, ItemLedger, Order, OrderProduct};

class CheckoutController extends Controller
{
    public function index(Request $request)
    {
        $carts = Cart::with(['product', 'color', 'size'])
            ->where('user_id', $request->user()->id)
            ->get();

        if ($carts->isEmpty()) {
            return redirect()->route('shop.catalog')->with('error', 'Your cart is empty.');
        }

        $subTotal = $carts->sum(fn ($c) => $c->product->after_discount * $c->quantity);
        $couponCode = $request->session()->get('coupon_code');
        $discountAmount = $this->computeDiscount($couponCode, $subTotal);

        return Inertia::render('Checkout/Index', [
            'carts' => $carts,
            'subTotal' => $subTotal,
            'discountAmount' => $discountAmount,
            'couponCode' => $couponCode,
            'countries' => Country::with('cities')->get(),
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email'],
            'mobile' => ['required', 'string', 'max:40'],
            'company' => ['nullable', 'string', 'max:120'],
            'country_id' => ['required', 'exists:countries,id'],
            'city_id' => ['required', 'exists:cities,id'],
            'address' => ['required', 'string', 'max:255'],
            'zip' => ['nullable', 'string', 'max:20'],
            'notes' => ['nullable', 'string', 'max:500'],
            'charge' => ['required', 'in:10,25'],
            'payment_method' => ['required', 'in:1,2,3'],
        ]);

        $user = $request->user();
        $carts = Cart::with('product')->where('user_id', $user->id)->get();
        if ($carts->isEmpty()) {
            return redirect()->route('shop.catalog')->with('error', 'Your cart is empty.');
        }

        $order = DB::transaction(function () use ($user, $carts, $data, $request) {
            $subTotal = $carts->sum(fn ($c) => $c->product->after_discount * $c->quantity);
            $discount = $this->computeDiscount($request->session()->get('coupon_code'), $subTotal);
            $charge = (int) $data['charge'];
            $total = max(0, $subTotal + $charge - $discount);

            $order = Order::create([
                'order_code' => '#' . random_int(10000000, 99999999),
                'user_id' => $user->id,
                'sub_total' => $subTotal,
                'discount' => $discount,
                'charge' => $charge,
                'total' => $total,
                'payment_method' => (int) $data['payment_method'],
                'order_status' => 1,
            ]);

            Billing::create([
                'order_id' => $order->id,
                'name' => $data['name'],
                'email' => $data['email'],
                'mobile' => $data['mobile'],
                'company' => $data['company'] ?? null,
                'country_id' => $data['country_id'],
                'city_id' => $data['city_id'],
                'address' => $data['address'],
                'zip' => $data['zip'] ?? null,
                'notes' => $data['notes'] ?? null,
            ]);

            foreach ($carts as $cart) {
                OrderProduct::create([
                    'order_id' => $order->id,
                    'user_id' => $user->id,
                    'product_id' => $cart->product_id,
                    'color_id' => $cart->color_id,
                    'size_id' => $cart->size_id,
                    'price' => $cart->product->after_discount,
                    'quantity' => $cart->quantity,
                ]);

                Inventory::where([
                    'product_id' => $cart->product_id,
                    'color_id' => $cart->color_id,
                    'size_id' => $cart->size_id,
                ])->decrement('quantity', $cart->quantity);

                ItemLedger::create([
                    'product_id' => $cart->product_id,
                    'color_id' => $cart->color_id,
                    'size_id' => $cart->size_id,
                    'quantity_stockin' => 0,
                    'quantity_stockout' => $cart->quantity,
                ]);
            }

            Cart::where('user_id', $user->id)->delete();
            $request->session()->forget('coupon_code');

            return $order;
        });

        // TODO: Integrate live Stripe / SSLCommerz SDK when payment_method is 2 or 3
        return redirect()->route('orders.success', $order->id);
    }

    private function computeDiscount(?string $code, int $subTotal): int
    {
        if (!$code) return 0;
        $coupon = Coupon::where('coupon_code', strtoupper($code))->first();
        if (!$coupon || now()->toDateString() > $coupon->validity) return 0;
        return $coupon->type === 1
            ? (int) round($subTotal * $coupon->discount / 100)
            : min($subTotal, $coupon->discount);
    }
}
