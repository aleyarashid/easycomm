<?php

namespace App\Http\Controllers;

use App\Models\{Category, Color, Faq, GenderGroup, HomeSlider, Inventory, OrderProduct, Product, SeoSetting, Size};
use Illuminate\Http\Request;
use Inertia\Inertia;

class FrontendController extends Controller
{
    private function buildSeo(string $pageKey, array $fallback = []): array
    {
        $row = SeoSetting::where('page_key', $pageKey)->first();

        return [
            'title' => $row?->meta_title ?: ($fallback['title'] ?? 'EasyCommerce'),
            'keywords' => $row?->meta_keywords ?: ($fallback['keywords'] ?? 'easycommerce, ecommerce, online store'),
            'description' => $row?->meta_description ?: ($fallback['description'] ?? 'Shop curated apparel, footwear, electronics, and everyday essentials.'),
            'og_title' => $row?->og_title ?: ($row?->meta_title ?: ($fallback['og_title'] ?? $fallback['title'] ?? 'EasyCommerce')),
            'og_description' => $row?->og_description ?: ($row?->meta_description ?: ($fallback['og_description'] ?? $fallback['description'] ?? '')),
            'og_image' => $row?->og_image ? '/storage/' . $row->og_image : ($fallback['og_image'] ?? null),
            'og_type' => $fallback['og_type'] ?? 'website',
            'canonical' => $fallback['canonical'] ?? url()->current(),
            'schema' => $fallback['schema'] ?? null,
        ];
    }

    public function index()
    {
        $categories = Category::orderBy('category_name')->get();
        $products = Product::with(['category', 'genderGroup', 'unit', 'discountRule', 'thumbnails'])->latest()->get();

        $topSelling = OrderProduct::selectRaw('product_id, SUM(quantity) as total_sold')
            ->groupBy('product_id')
            ->orderByDesc('total_sold')
            ->take(3)
            ->with('product.category')
            ->get();

        $seo = $this->buildSeo('home', [
            'title' => 'EasyCommerce — Everyday Essentials, Curated to Last',
            'description' => 'Browse apparel, footwear, electronics, and accessories with dynamic discounts, verified reviews, and wishlists.',
            'schema' => [
                '@context' => 'https://schema.org',
                '@type' => 'WebSite',
                'name' => 'EasyCommerce',
                'url' => url('/'),
            ],
        ]);

        $sliders = HomeSlider::where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        return Inertia::render('Shop/Index', [
            'categories' => $categories,
            'products' => $products,
            'topSelling' => $topSelling,
            'sliders' => $sliders,
            'seo' => $seo,
        ]);
    }

    public function about()
    {
        $page = SeoSetting::where('page_key', 'about')->first();
        $seo = $this->buildSeo('about', [
            'title' => 'About Us — EasyCommerce',
            'description' => 'Learn about EasyCommerce, our commitment to quality essentials, fair pricing, and responsive service.',
            'schema' => [
                '@context' => 'https://schema.org',
                '@type' => 'AboutPage',
                'name' => 'About EasyCommerce',
                'url' => url('/about'),
            ],
        ]);

        return Inertia::render('About/Index', [
            'page' => $page,
            'seo' => $seo,
        ]);
    }

    public function catalog(Request $request)
    {
        $filters = $request->only(['q', 'category_id', 'gender_group_id', 'min', 'max', 'color_id', 'size_id', 'sort']);

        $query = Product::with(['category', 'genderGroup', 'unit', 'discountRule', 'thumbnails'])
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

        $seo = $this->buildSeo('shop', [
            'title' => 'Shop Catalog — EasyCommerce',
            'description' => 'Filter and explore the full EasyCommerce catalog by category, gender group, color, size, and price.',
        ]);

        return Inertia::render('Shop/Catalog', [
            'products' => $query->get(),
            'categories' => Category::orderBy('category_name')->get(),
            'genderGroups' => GenderGroup::orderBy('group_name')->get(),
            'colors' => Color::all(),
            'sizes' => Size::with('genderGroup')->get(),
            'filters' => $filters,
            'seo' => $seo,
        ]);
    }

    public function show(string $slug)
    {
        $product = Product::with(['category', 'subcategory', 'genderGroup', 'unit', 'discountRule', 'thumbnails'])
            ->where('slug', $slug)
            ->firstOrFail();

        $inventories = Inventory::with(['color', 'size.genderGroup'])
            ->where('product_id', $product->id)
            ->get();

        $reviews = OrderProduct::with('user:id,name')
            ->where('product_id', $product->id)
            ->whereNotNull('review')
            ->where('is_approved', true)
            ->latest()
            ->get();

        $related = Product::with(['category', 'genderGroup', 'unit', 'thumbnails'])
            ->where('category_id', $product->category_id)
            ->where('id', '!=', $product->id)
            ->take(4)
            ->get();

        $plainShort = trim(strip_tags((string) $product->short_desp));
        $firstThumb = $product->thumbnails->first()?->thumbnail;
        $ogImage = $product->og_image
            ? '/storage/' . $product->og_image
            : ($product->preview ? '/storage/' . $product->preview : ($firstThumb ? '/storage/' . $firstThumb : null));
        $avgRating = $reviews->count() ? round($reviews->avg('star'), 1) : null;

        $seo = [
            'title' => $product->meta_title ?: "{$product->product_name} — EasyCommerce",
            'keywords' => $product->meta_keywords ?: implode(', ', array_filter([$product->product_name, $product->brand, $product->category?->category_name])),
            'description' => $product->meta_description ?: $plainShort,
            'og_title' => $product->og_title ?: ($product->meta_title ?: $product->product_name),
            'og_description' => $product->og_description ?: ($product->meta_description ?: $plainShort),
            'og_image' => $ogImage,
            'og_type' => 'product',
            'canonical' => url("/product/{$product->slug}"),
            'schema' => array_filter([
                '@context' => 'https://schema.org',
                '@type' => 'Product',
                'name' => $product->product_name,
                'description' => $plainShort,
                'sku' => $product->sku,
                'brand' => $product->brand ? ['@type' => 'Brand', 'name' => $product->brand] : null,
                'image' => $ogImage ? url($ogImage) : null,
                'offers' => [
                    '@type' => 'Offer',
                    'priceCurrency' => 'USD',
                    'price' => $product->after_discount,
                    'availability' => $inventories->sum('quantity') > 0
                        ? 'https://schema.org/InStock'
                        : 'https://schema.org/OutOfStock',
                ],
                'aggregateRating' => $avgRating ? [
                    '@type' => 'AggregateRating',
                    'ratingValue' => $avgRating,
                    'reviewCount' => $reviews->count(),
                ] : null,
            ]),
        ];

        return Inertia::render('Shop/ProductShow', [
            'product' => $product,
            'inventories' => $inventories,
            'reviews' => $reviews,
            'related' => $related,
            'seo' => $seo,
        ]);
    }

    public function faq()
    {
        return Inertia::render('Faq/Index', [
            'faqs' => Faq::all(),
        ]);
    }
}
