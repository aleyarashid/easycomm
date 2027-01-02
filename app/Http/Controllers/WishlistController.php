<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\Wishlist;
use Illuminate\Http\Request;
use Inertia\Inertia;

class WishlistController extends Controller
{
    public function index(Request $request)
    {
        $items = Wishlist::with(['product.category', 'product.genderGroup', 'product.unit', 'product.discountRule', 'product.thumbnails'])
            ->where('user_id', $request->user()->id)
            ->latest()
            ->get();

        return Inertia::render('Wishlist/Index', [
            'wishlists' => $items,
        ]);
    }

    public function toggle(Request $request)
    {
        $data = $request->validate([
            'product_id' => ['required', 'exists:products,id'],
        ]);

        $userId = $request->user()->id;
        $existing = Wishlist::where('user_id', $userId)
            ->where('product_id', $data['product_id'])
            ->first();

        if ($existing) {
            $existing->delete();
            return back()->with('info', 'Removed from wishlist.');
        }

        Wishlist::create([
            'user_id' => $userId,
            'product_id' => $data['product_id'],
        ]);

        return back()->with('success', 'Added to wishlist.');
    }

    public function destroy(Request $request, Product $product)
    {
        Wishlist::where('user_id', $request->user()->id)
            ->where('product_id', $product->id)
            ->delete();

        return back()->with('info', 'Removed from wishlist.');
    }
}
