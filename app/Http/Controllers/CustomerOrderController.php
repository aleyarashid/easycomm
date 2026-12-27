<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\{Order, OrderProduct};

class CustomerOrderController extends Controller
{
    public function index(Request $request)
    {
        $orders = Order::with(['items.product', 'items.color', 'items.size.genderGroup'])
            ->where('user_id', $request->user()->id)
            ->latest()
            ->get();

        return Inertia::render('Orders/Index', ['orders' => $orders]);
    }

    public function success(Request $request, Order $order)
    {
        abort_unless($order->user_id === $request->user()->id, 403);
        return Inertia::render('Orders/Success', ['order' => $order]);
    }

    public function invoice(Request $request, Order $order)
    {
        abort_unless($order->user_id === $request->user()->id || $request->user()->is_admin, 403);
        $order->load(['billing.country', 'billing.city', 'items.product', 'items.color', 'items.size.genderGroup']);
        return Inertia::render('Orders/Invoice', ['order' => $order]);
    }

    public function storeReview(Request $request, OrderProduct $orderProduct)
    {
        abort_unless($orderProduct->user_id === $request->user()->id, 403);
        $data = $request->validate([
            'star' => ['required', 'integer', 'min:1', 'max:5'],
            'review' => ['required', 'string', 'max:1000'],
        ]);
        $orderProduct->update($data);
        return back()->with('success', 'Thank you for your review!');
    }

    public function updateProfile(Request $request)
    {
        $user = $request->user();
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'phone' => ['nullable', 'string', 'max:40'],
            'country' => ['nullable', 'string', 'max:80'],
            'address' => ['nullable', 'string', 'max:255'],
        ]);
        $user->update($data);
        return back()->with('success', 'Profile updated.');
    }
}
