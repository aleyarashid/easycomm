<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\{Category, Color, Faq, GenderGroup, Inventory, OrderProduct, Product, Size};

class FrontendController extends Controller
{
    public function index()
    {
        $categories = Category::orderBy('category_name')->get();
        $products = Product::with('category')->latest()->get();

        $topSelling = OrderProduct::selectRaw('product_id, SUM(quantity) as total_sold')
            ->groupBy('product_id')
            ->orderByDesc('total_sold')
            ->take(3)
            ->with('product.category')
            ->get();

        return Inertia::render('Shop/Index', [
            'categories' => $categories,
            'products' => $products,
            'topSelling' => $topSelling,
        ]);
    }

    public function catalog(Request $request)
    {
        $filters = $request->only(['q', 'category_id', 'gender_group_id', 'min', 'max', 'color_id', 'size_id', 'sort']);

        $query = Product::with(['category', 'genderGroup'])
            ->when($filters['q'] ?? null, function ($q, $term) {
                $q->where(fn ($sub) => $sub
                    ->where('product_name', 'like', "%{$term}%")
                    ->orWhere('short_desp', 'like', "%{$term}%")
                    ->orWhere('brand', 'like', "%{$term}%"));
            })
            ->when($filters['category_id'] ?? null, fn ($q, $id) => $q->where('category_id', (int) $id))
            ->when($filters['gender_group_id'] ?? null, fn ($q, $id) => $q->where('gender_group_id', (int) $id))
            ->when(isset($filters['min']) && $filters['min'] !== '', fn ($q) => $q->where('after_discount', '>=', (int) $filters['min']))
            ->when(isset($filters['max']) && $filters['max'] !== '', fn ($q) => $q->where('after_discount', '<=', (int) $filters['max']))
            ->when(($filters['color_id'] ?? null) || ($filters['size_id'] ?? null), function ($q) use ($filters) {
                $q->whereHas('inventories', function ($inv) use ($filters) {
                    if (!empty($filters['color_id'])) {
                        $inv->where('color_id', (int) $filters['color_id']);
                    }
                    if (!empty($filters['size_id'])) {
                        $inv->where('size_id', (int) $filters['size_id']);
                    }
                });
            });

        match ((string) ($filters['sort'] ?? '')) {
            '1' => $query->orderBy('after_discount', 'asc'),
            '2' => $query->orderBy('after_discount', 'desc'),
            '3' => $query->orderBy('product_name', 'asc'),
            '4' => $query->orderBy('product_name', 'desc'),
            default => $query->latest(),
        };

        return Inertia::render('Shop/Catalog', [
            'products' => $query->get(),
            'categories' => Category::orderBy('category_name')->get(),
            'genderGroups' => GenderGroup::orderBy('group_name')->get(),
            'colors' => Color::all(),
            'sizes' => Size::with('genderGroup')->get(),
            'filters' => $filters,
        ]);
    }

    public function show(string $slug)
    {
        $product = Product::with(['category', 'genderGroup', 'thumbnails'])->where('slug', $slug)->firstOrFail();

        $inventories = Inventory::with(['color', 'size.genderGroup'])
            ->where('product_id', $product->id)
            ->get();

        $reviews = OrderProduct::with('user:id,name')
            ->where('product_id', $product->id)
            ->whereNotNull('review')
            ->latest()
            ->get();

        $related = Product::with('category')
            ->where('category_id', $product->category_id)
            ->where('id', '!=', $product->id)
            ->take(4)
            ->get();

        return Inertia::render('Shop/ProductShow', [
            'product' => $product,
            'inventories' => $inventories,
            'reviews' => $reviews,
            'related' => $related,
        ]);
    }

    public function faq()
    {
        return Inertia::render('Faq/Index', [
            'faqs' => Faq::all(),
        ]);
    }
}
