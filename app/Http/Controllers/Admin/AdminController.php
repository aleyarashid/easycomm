<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Color;
use App\Models\Coupon;
use App\Models\Discount;
use App\Models\Faq;
use App\Models\GenderGroup;
use App\Models\HomeSlider;
use App\Models\Inventory;
use App\Models\ItemLedger;
use App\Models\Order;
use App\Models\OrderProduct;
use App\Models\Product;
use App\Models\SeoSetting;
use App\Models\Size;
use App\Models\Subcategory;
use App\Models\Thumbnail;
use App\Models\Unit;
use App\Models\User;
use App\Models\Wishlist;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class AdminController extends Controller
{
    public function dashboard()
    {
        return Inertia::render('Admin/Dashboard', [
            'stats' => [
                'products' => Product::count(),
                'orders' => Order::count(),
                'customers' => User::where('is_admin', false)->count(),
                'revenue' => (int) Order::sum('total'),
            ],
            'recentOrders' => Order::with('billing')->latest()->take(5)->get(),
            'ledgers' => ItemLedger::with(['product:id,product_name', 'color:id,color_name', 'size:id,gender_group_id,size_name', 'size.genderGroup:id,group_name'])
                ->latest()->take(25)->get(),
        ]);
    }

    // --- Categories ---
    public function categories()
    {
        return Inertia::render('Admin/Categories', [
            'categories' => Category::orderBy('category_name')->get(),
            'trashed' => Category::onlyTrashed()->get(),
        ]);
    }

    public function storeCategory(Request $request)
    {
        $data = $request->validate([
            'category_name' => ['required', 'string', 'max:100', Rule::unique('categories', 'category_name')],
            'category_image' => ['nullable', 'image', 'max:4096'],
        ]);

        $path = null;
        if ($request->hasFile('category_image')) {
            $safe_name = str_replace(['/', '\\', '..', ' '], '-', $request->category_name);
            $random_name = Str::lower($safe_name).'-'.random_int(10000, 99999);
            $category_image = $request->category_image;
            $extension = $category_image->extension();
            $file_name = $random_name.'.'.$extension;
            $path = $category_image->storeAs('categories', $file_name, 'public');
        }

        Category::create(['category_name' => $data['category_name'], 'category_image' => $path]);

        return back()->with('success', 'Category added.');
    }

    public function updateCategory(Request $request, Category $category)
    {
        $data = $request->validate([
            'category_name' => ['required', 'string', 'max:100', Rule::unique('categories', 'category_name')->ignore($category->id)],
            'category_image' => ['nullable', 'image', 'max:4096'],
        ]);

        $path = $category->category_image;
        if ($request->hasFile('category_image')) {
            if ($category->category_image) {
                Storage::disk('public')->delete($category->category_image);
            }
            $safe_name = str_replace(['/', '\\', '..', ' '], '-', $request->category_name);
            $random_name = Str::lower($safe_name).'-'.random_int(10000, 99999);
            $category_image = $request->category_image;
            $extension = $category_image->extension();
            $file_name = $random_name.'.'.$extension;
            $path = $category_image->storeAs('categories', $file_name, 'public');
        }

        $category->update([
            'category_name' => $data['category_name'],
            'category_image' => $path,
        ]);

        return back()->with('success', 'Category updated.');
    }

    public function trashCategory(Category $category)
    {
        $category->delete();

        return back()->with('info', 'Category moved to trash.');
    }

    public function restoreCategory(int $id)
    {
        Category::onlyTrashed()->findOrFail($id)->restore();

        return back()->with('success', 'Category restored.');
    }

    public function forceDeleteCategory(int $id)
    {
        $cat = Category::onlyTrashed()->findOrFail($id);
        if ($cat->category_image) {
            Storage::disk('public')->delete($cat->category_image);
        }
        $cat->forceDelete();

        return back()->with('info', 'Category permanently deleted.');
    }

    // --- Subcategories ---
    public function subcategories()
    {
        return Inertia::render('Admin/Subcategories', [
            'categories' => Category::orderBy('category_name')->get(),
            'subcategories' => Subcategory::with('category')->latest()->get(),
            'trashed' => Subcategory::onlyTrashed()->with('category')->latest('deleted_at')->get(),
        ]);
    }

    public function storeSubcategory(Request $request)
    {
        $data = $request->validate([
            'category_id' => ['required', 'exists:categories,id'],
            'subcategory_name' => ['required', 'string', 'max:100', Rule::unique('subcategories', 'subcategory_name')],
            'subcategory_image' => ['nullable', 'image', 'max:4096'],
            'remarks' => ['nullable', 'string', 'max:500'],
        ]);

        $path = null;
        if ($request->hasFile('subcategory_image')) {
            $safe_name = str_replace(['/', '\\', '..', ' '], '-', $request->subcategory_name);
            $random_name = Str::lower($safe_name).'-'.random_int(10000, 99999);
            $subcategory_image = $request->subcategory_image;
            $extension = $subcategory_image->extension();
            $file_name = $random_name.'.'.$extension;
            $path = $subcategory_image->storeAs('subcategories', $file_name, 'public');
        }

        Subcategory::create([
            'category_id' => $data['category_id'],
            'subcategory_name' => $data['subcategory_name'],
            'subcategory_image' => $path,
            'remarks' => $data['remarks'] ?? null,
        ]);

        return back()->with('success', 'Subcategory added.');
    }

    public function updateSubcategory(Request $request, Subcategory $subcategory)
    {
        $data = $request->validate([
            'category_id' => ['required', 'exists:categories,id'],
            'subcategory_name' => ['required', 'string', 'max:100', Rule::unique('subcategories', 'subcategory_name')->ignore($subcategory->id)],
            'subcategory_image' => ['nullable', 'image', 'max:4096'],
            'remarks' => ['nullable', 'string', 'max:500'],
        ]);

        $path = $subcategory->subcategory_image;
        if ($request->hasFile('subcategory_image')) {
            if ($subcategory->subcategory_image) {
                Storage::disk('public')->delete($subcategory->subcategory_image);
            }
            $safe_name = str_replace(['/', '\\', '..', ' '], '-', $request->subcategory_name);
            $random_name = Str::lower($safe_name).'-'.random_int(10000, 99999);
            $subcategory_image = $request->subcategory_image;
            $extension = $subcategory_image->extension();
            $file_name = $random_name.'.'.$extension;
            $path = $subcategory_image->storeAs('subcategories', $file_name, 'public');
        }

        $subcategory->update([
            'category_id' => $data['category_id'],
            'subcategory_name' => $data['subcategory_name'],
            'subcategory_image' => $path,
            'remarks' => $data['remarks'] ?? null,
        ]);

        return back()->with('success', 'Subcategory updated.');
    }

    public function trashSubcategory(Subcategory $subcategory)
    {
        $subcategory->delete();

        return back()->with('info', 'Subcategory moved to trash.');
    }

    public function restoreSubcategory(int $id)
    {
        Subcategory::onlyTrashed()->findOrFail($id)->restore();

        return back()->with('success', 'Subcategory restored.');
    }

    public function forceDeleteSubcategory(int $id)
    {
        $sub = Subcategory::onlyTrashed()->findOrFail($id);
        if ($sub->subcategory_image) {
            Storage::disk('public')->delete($sub->subcategory_image);
        }
        $sub->forceDelete();

        return back()->with('info', 'Subcategory permanently deleted.');
    }

    private function sanitizeRichStyle(string $style): string
    {
        if ($style === '' || preg_match('/(?:url\s*\(|expression\s*\(|javascript:|vbscript:|\\\\)/i', $style)) {
            return '';
        }

        $colorRe = '/^(?:#[0-9a-f]{3,8}|rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}(?:\s*,\s*(?:0|1|0?\.\d+))?\s*\)|[a-z]{3,20}|transparent|inherit|initial)$/i';
        $sizeRe = '/^(?:auto|\d{1,4}(?:\.\d{1,2})?(?:px|pt|em|rem|%))$/i';
        $lineHeightRe = '/^(?:normal|\d{1,3}(?:\.\d{1,2})?(?:px|em|rem|%)?)$/i';
        $fontFamilyRe = '/^[a-z0-9\s,\'"-]{1,120}$/i';
        $borderRe = '/^\d{1,2}px\s+(?:solid|dashed|dotted|double|none)(?:\s+(?:#[0-9a-f]{3,8}|rgba?\([^;{}()]+\)|[a-z]{3,20}))?$/i';

        $kept = [];
        foreach (explode(';', $style) as $decl) {
            $pos = strpos($decl, ':');
            if ($pos === false) {
                continue;
            }
            $prop = strtolower(trim(substr($decl, 0, $pos)));
            $val = trim(substr($decl, $pos + 1));
            if ($val === '') {
                continue;
            }

            $valid = match ($prop) {
                'color', 'background-color', 'border-color' => (bool) preg_match($colorRe, $val),
                'font-family' => (bool) preg_match($fontFamilyRe, $val) && !preg_match('/(?:url|expression|javascript)/i', $val),
                'font-size' => (function () use ($sizeRe, $val) {
                    if (!preg_match($sizeRe, $val)) {
                        return false;
                    }
                    if (preg_match('/^(\d+(?:\.\d+)?)px$/i', $val, $m)) {
                        $n = (float) $m[1];
                        return $n >= 8 && $n <= 72;
                    }
                    return true;
                })(),
                'font-weight' => (bool) preg_match('/^(?:normal|bold|bolder|lighter|[1-9]00)$/i', $val),
                'font-style' => (bool) preg_match('/^(?:normal|italic|oblique)$/i', $val),
                'text-decoration' => (bool) preg_match('/^(?:none|underline|line-through|overline)(?:\s+(?:underline|line-through|overline))*$/i', $val),
                'text-align' => (bool) preg_match('/^(?:left|center|right|justify)$/i', $val),
                'line-height' => (bool) preg_match($lineHeightRe, $val),
                'margin-left', 'padding-left', 'text-indent', 'width', 'max-width', 'height' => (bool) preg_match($sizeRe, $val),
                'border' => (bool) preg_match($borderRe, $val),
                'border-collapse' => (bool) preg_match('/^(?:collapse|separate)$/i', $val),
                'vertical-align' => (bool) preg_match('/^(?:top|middle|bottom|baseline|sub|super)$/i', $val),
                default => false,
            };

            if ($valid) {
                $kept[] = "{$prop}: {$val}";
            }
        }

        return implode('; ', $kept);
    }

    private function isSafeRichHref(string $url): bool
    {
        $val = trim($url);
        if ($val === '') {
            return false;
        }
        if (str_starts_with($val, '/') || str_starts_with($val, '#')) {
            return !str_starts_with($val, '//');
        }
        $scheme = strtolower((string) parse_url($val, PHP_URL_SCHEME));
        return in_array($scheme, ['http', 'https', 'mailto', 'tel'], true);
    }

    private function isSafeRichImgSrc(string $src): bool
    {
        $val = trim($src);
        if ($val === '') {
            return false;
        }
        if (preg_match('/^data:image\/(?:png|jpeg|jpg|gif|webp);base64,[a-z0-9+\/=\s]+$/i', $val)) {
            return strlen($val) <= 750000;
        }
        if (str_starts_with($val, '/')) {
            return !str_starts_with($val, '//');
        }
        $scheme = strtolower((string) parse_url($val, PHP_URL_SCHEME));
        return in_array($scheme, ['http', 'https'], true);
    }

    private function sanitizeRichHtml(?string $html): ?string
    {
        if ($html === null || trim($html) === '') {
            return null;
        }

        if (!class_exists(\DOMDocument::class)) {
            $clean = preg_replace('#<(script|style|iframe|object|embed|svg|math|form|input|button|textarea|select)[^>]*>.*?</\1>#is', '', $html);
            $clean = strip_tags($clean, '<p><br><div><span><b><strong><i><em><u><s><strike><del><ins><sub><sup><mark><small><big><font><h1><h2><h3><h4><h5><h6><ul><ol><li><blockquote><pre><code><hr><a><img><table><caption><thead><tbody><tfoot><tr><th><td><colgroup><col>');
            $clean = preg_replace('/\s+on[a-z0-9_-]*\s*=\s*(?:"[^"]*"|\'[^\']*\'|[^\s>]+)/i', '', $clean);
            return trim($clean);
        }

        $allowedTags = [
            'p', 'br', 'div', 'span',
            'b', 'strong', 'i', 'em', 'u', 's', 'strike', 'del', 'ins',
            'sub', 'sup', 'mark', 'small', 'big', 'font',
            'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
            'ul', 'ol', 'li',
            'blockquote', 'pre', 'code', 'hr',
            'a', 'img',
            'table', 'caption', 'thead', 'tbody', 'tfoot', 'tr', 'th', 'td', 'colgroup', 'col',
        ];
        $dropWithContent = ['script', 'style', 'iframe', 'object', 'embed', 'svg', 'math', 'template', 'form', 'input', 'button', 'textarea', 'select', 'noscript', 'head', 'title'];
        $colorRe = '/^(?:#[0-9a-f]{3,8}|rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}(?:\s*,\s*(?:0|1|0?\.\d+))?\s*\)|[a-z]{3,20}|transparent|inherit|initial)$/i';

        $dom = new \DOMDocument('1.0', 'UTF-8');
        $prevErrors = libxml_use_internal_errors(true);
        $wrapped = '<?xml encoding="UTF-8"><div id="__ec_root__">'.$html.'</div>';
        $dom->loadHTML($wrapped, LIBXML_HTML_NOIMPLIED | LIBXML_HTML_NODEFDTD);
        libxml_clear_errors();
        libxml_use_internal_errors($prevErrors);

        $root = $dom->getElementById('__ec_root__');
        if (!$root) {
            return null;
        }

        $walk = function (\DOMNode $node) use (&$walk, $allowedTags, $dropWithContent, $colorRe): void {
            $children = [];
            foreach ($node->childNodes as $child) {
                $children[] = $child;
            }
            foreach ($children as $child) {
                if ($child->nodeType === XML_COMMENT_NODE) {
                    $node->removeChild($child);
                    continue;
                }
                if ($child->nodeType !== XML_ELEMENT_NODE) {
                    continue;
                }
                $tag = strtolower($child->nodeName);
                if (in_array($tag, $dropWithContent, true)) {
                    $node->removeChild($child);
                    continue;
                }
                if (!in_array($tag, $allowedTags, true)) {
                    $grandChildren = [];
                    foreach ($child->childNodes as $gc) {
                        $grandChildren[] = $gc;
                    }
                    foreach ($grandChildren as $gc) {
                        $node->insertBefore($gc, $child);
                    }
                    $node->removeChild($child);
                    $walk($node);
                    continue;
                }

                $attrs = [];
                foreach ($child->attributes as $attr) {
                    $attrs[] = [$attr->nodeName, $attr->nodeValue];
                }
                foreach ($attrs as [$attrName, $attrVal]) {
                    $child->removeAttribute($attrName);
                }

                $hasSafeHref = false;
                $hasSafeImgSrc = false;

                foreach ($attrs as [$attrName, $attrVal]) {
                    $lower = strtolower($attrName);
                    if ($lower === 'style') {
                        $cleanStyle = $this->sanitizeRichStyle($attrVal);
                        if ($cleanStyle !== '') {
                            $child->setAttribute('style', $cleanStyle);
                        }
                        continue;
                    }
                    if ($tag === 'a' && $lower === 'href' && $this->isSafeRichHref($attrVal)) {
                        $child->setAttribute('href', trim($attrVal));
                        $hasSafeHref = true;
                        continue;
                    }
                    if ($tag === 'a' && $lower === 'title') {
                        $child->setAttribute('title', $attrVal);
                        continue;
                    }
                    if ($tag === 'img' && $lower === 'src' && $this->isSafeRichImgSrc($attrVal)) {
                        $child->setAttribute('src', trim($attrVal));
                        $hasSafeImgSrc = true;
                        continue;
                    }
                    if ($tag === 'img' && in_array($lower, ['alt', 'title'], true)) {
                        $child->setAttribute($lower, $attrVal);
                        continue;
                    }
                    if ($tag === 'img' && in_array($lower, ['width', 'height'], true) && preg_match('/^\d{1,4}%?$/', trim($attrVal))) {
                        $child->setAttribute($lower, trim($attrVal));
                        continue;
                    }
                    if (in_array($tag, ['td', 'th'], true) && in_array($lower, ['colspan', 'rowspan'], true) && preg_match('/^\d{1,2}$/', trim($attrVal))) {
                        $child->setAttribute($lower, trim($attrVal));
                        continue;
                    }
                    if ($tag === 'col' && $lower === 'span' && preg_match('/^\d{1,2}$/', trim($attrVal))) {
                        $child->setAttribute('span', trim($attrVal));
                        continue;
                    }
                    if ($tag === 'font') {
                        if ($lower === 'color' && preg_match($colorRe, trim($attrVal))) {
                            $child->setAttribute('color', trim($attrVal));
                        } elseif ($lower === 'size' && preg_match('/^[1-7]$/', trim($attrVal))) {
                            $child->setAttribute('size', trim($attrVal));
                        } elseif ($lower === 'face' && preg_match('/^[a-z0-9\s,\'"-]{1,120}$/i', trim($attrVal))) {
                            $child->setAttribute('face', trim($attrVal));
                        }
                    }
                }

                if ($tag === 'a' && $hasSafeHref) {
                    $child->setAttribute('target', '_blank');
                    $child->setAttribute('rel', 'noopener noreferrer');
                }
                if ($tag === 'img' && !$hasSafeImgSrc) {
                    $node->removeChild($child);
                    continue;
                }

                $walk($child);
            }
        };

        $walk($root);

        $out = '';
        foreach ($root->childNodes as $child) {
            $out .= $dom->saveHTML($child);
        }

        return trim($out);
    }

    private function applyProductDiscount(array &$data): void
    {
        $price = (int) $data['price'];
        $discountId = !empty($data['discount_id']) ? (int) $data['discount_id'] : null;

        if ($discountId) {
            $rule = Discount::find($discountId);
            if ($rule) {
                $computed = $rule->computeDiscountedPrice($price);
                $data['discount_id'] = $rule->id;
                $data['discount'] = $computed['discount_percent'];
                $data['after_discount'] = $computed['after_discount'];
                return;
            }
        }

        $pct = max(0, min(100, (int) ($data['discount'] ?? 0)));
        $data['discount_id'] = null;
        $data['discount'] = $pct;
        $data['after_discount'] = max(0, (int) round($price - ($price * $pct / 100)));
    }

    // --- Products ---
    public function products()
    {
        $products = Product::with(['category', 'subcategory', 'genderGroup', 'unit', 'discountRule', 'thumbnails'])
            ->withSum('inventories as stock', 'quantity')
            ->latest()
            ->get();

        return Inertia::render('Admin/Products', [
            'products' => $products,
            'categories' => Category::orderBy('category_name')->get(),
            'subcategories' => Subcategory::all(),
            'genderGroups' => GenderGroup::orderBy('group_name')->get(),
            'units' => Unit::orderBy('unit_name')->get(),
            'discounts' => Discount::orderBy('name')->get(),
        ]);
    }

    public function storeProduct(Request $request)
    {
        $data = $request->validate([
            'product_name' => ['required', 'string', 'max:160'],
            'category_id' => ['required', 'exists:categories,id'],
            'subcategory_id' => ['nullable', 'exists:subcategories,id'],
            'gender_group_id' => ['nullable', 'exists:gender_groups,id'],
            'unit_id' => ['nullable', 'exists:units,id'],
            'discount_id' => ['nullable', 'exists:discounts,id'],
            'price' => ['required', 'integer', 'min:0'],
            'discount' => ['nullable', 'integer', 'min:0', 'max:100'],
            'brand' => ['nullable', 'string', 'max:80'],
            'short_desp' => ['required', 'string', 'max:20000'],
            'long_desp' => ['nullable', 'string'],
            'additional_info' => ['nullable', 'string'],
            'preview' => ['nullable', 'image', 'mimes:jpg,jpeg,png,gif,webp', 'max:4096'],
            'thumbnails' => ['nullable', 'array', 'max:6'],
            'thumbnails.*' => ['image', 'mimes:jpg,jpeg,png,gif,webp', 'max:4096'],
            'slug' => ['nullable', 'string', 'max:180', Rule::unique('products', 'slug')],
            'sku' => ['nullable', 'string', 'max:80', Rule::unique('products', 'sku')],
            'meta_title' => ['nullable', 'string', 'max:160'],
            'meta_keywords' => ['nullable', 'string', 'max:500'],
            'meta_description' => ['nullable', 'string', 'max:1000'],
            'og_title' => ['nullable', 'string', 'max:160'],
            'og_description' => ['nullable', 'string', 'max:1000'],
            'og_image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,gif,webp', 'max:4096'],
        ], [
            'thumbnails.max' => 'Each product can have at most 6 thumbnail images.',
        ]);

        unset($data['thumbnails']);

        $cat = Category::findOrFail($data['category_id']);
        $this->applyProductDiscount($data);

        $preview = $request->hasFile('preview')
            ? $request->file('preview')->store('products', 'public')
            : null;
        $ogImage = $request->hasFile('og_image')
            ? $request->file('og_image')->store('seo', 'public')
            : null;

        $slug = !empty($data['slug'])
            ? Str::slug($data['slug'])
            : Str::slug($data['product_name']).'-'.random_int(10000, 99999);
        $sku = !empty($data['sku'])
            ? strtoupper(trim($data['sku']))
            : strtoupper(Str::substr($cat->category_name, 0, 3)).'-'.random_int(100000, 999999);

        $product = Product::create([
            ...$data,
            'short_desp' => $this->sanitizeRichHtml($data['short_desp']) ?? '',
            'long_desp' => $this->sanitizeRichHtml($data['long_desp'] ?? null),
            'additional_info' => $this->sanitizeRichHtml($data['additional_info'] ?? null),
            'preview' => $preview,
            'og_image' => $ogImage,
            'slug' => $slug,
            'sku' => $sku,
        ]);

        foreach ($request->file('thumbnails', []) as $thumbFile) {
            if ($thumbFile && $thumbFile->isValid()) {
                $thumbPath = $thumbFile->store('products/thumbnails', 'public');
                Thumbnail::create([
                    'product_id' => $product->id,
                    'thumbnail' => $thumbPath,
                ]);
            }
        }

        return back()->with('success', 'Product created.');
    }

    public function updateProduct(Request $request, Product $product)
    {
        $data = $request->validate([
            'product_name' => ['required', 'string', 'max:160'],
            'category_id' => ['required', 'exists:categories,id'],
            'subcategory_id' => ['nullable', 'exists:subcategories,id'],
            'gender_group_id' => ['nullable', 'exists:gender_groups,id'],
            'unit_id' => ['nullable', 'exists:units,id'],
            'discount_id' => ['nullable', 'exists:discounts,id'],
            'price' => ['required', 'integer', 'min:0'],
            'discount' => ['nullable', 'integer', 'min:0', 'max:100'],
            'brand' => ['nullable', 'string', 'max:80'],
            'short_desp' => ['required', 'string', 'max:20000'],
            'long_desp' => ['nullable', 'string'],
            'additional_info' => ['nullable', 'string'],
            'preview' => ['nullable', 'image', 'mimes:jpg,jpeg,png,gif,webp', 'max:4096'],
            'remove_preview' => ['nullable', 'boolean'],
            'thumbnails' => ['nullable', 'array', 'max:6'],
            'thumbnails.*' => ['image', 'mimes:jpg,jpeg,png,gif,webp', 'max:4096'],
            'remove_thumbnail_ids' => ['nullable', 'array'],
            'remove_thumbnail_ids.*' => ['integer'],
            'slug' => ['required', 'string', 'max:180', Rule::unique('products', 'slug')->ignore($product->id)],
            'sku' => ['required', 'string', 'max:80', Rule::unique('products', 'sku')->ignore($product->id)],
            'meta_title' => ['nullable', 'string', 'max:160'],
            'meta_keywords' => ['nullable', 'string', 'max:500'],
            'meta_description' => ['nullable', 'string', 'max:1000'],
            'og_title' => ['nullable', 'string', 'max:160'],
            'og_description' => ['nullable', 'string', 'max:1000'],
            'og_image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,gif,webp', 'max:4096'],
        ], [
            'thumbnails.max' => 'Each product can have at most 6 thumbnail images.',
        ]);

        $removeIds = array_map('intval', $data['remove_thumbnail_ids'] ?? []);
        $removePreview = (bool) ($data['remove_preview'] ?? false);
        unset($data['thumbnails'], $data['remove_thumbnail_ids'], $data['remove_preview']);

        $toRemove = !empty($removeIds)
            ? $product->thumbnails()->whereIn('id', $removeIds)->get()
            : collect();
        $remainingCount = $product->thumbnails()->count() - $toRemove->count();
        $newFiles = $request->file('thumbnails', []);

        if ($remainingCount + count($newFiles) > 6) {
            return back()->withErrors([
                'thumbnails' => 'Each product can have at most 6 thumbnail images.',
            ])->withInput();
        }

        $this->applyProductDiscount($data);

        $preview = $product->preview;
        if ($request->hasFile('preview')) {
            if ($product->preview) {
                Storage::disk('public')->delete($product->preview);
            }
            $preview = $request->file('preview')->store('products', 'public');
        } elseif ($removePreview) {
            if ($product->preview) {
                Storage::disk('public')->delete($product->preview);
            }
            $preview = null;
        }

        $ogImage = $product->og_image;
        if ($request->hasFile('og_image')) {
            if ($product->og_image) {
                Storage::disk('public')->delete($product->og_image);
            }
            $ogImage = $request->file('og_image')->store('seo', 'public');
        }

        $product->update([
            ...$data,
            'short_desp' => $this->sanitizeRichHtml($data['short_desp']) ?? '',
            'long_desp' => $this->sanitizeRichHtml($data['long_desp'] ?? null),
            'additional_info' => $this->sanitizeRichHtml($data['additional_info'] ?? null),
            'preview' => $preview,
            'og_image' => $ogImage,
            'slug' => Str::slug($data['slug']),
            'sku' => strtoupper(trim($data['sku'])),
        ]);

        foreach ($toRemove as $thumb) {
            if ($thumb->thumbnail) {
                Storage::disk('public')->delete($thumb->thumbnail);
            }
            $thumb->delete();
        }

        foreach ($newFiles as $thumbFile) {
            if ($thumbFile && $thumbFile->isValid()) {
                $thumbPath = $thumbFile->store('products/thumbnails', 'public');
                Thumbnail::create([
                    'product_id' => $product->id,
                    'thumbnail' => $thumbPath,
                ]);
            }
        }

        return back()->with('success', 'Product updated.');
    }

    public function deleteProductThumbnail(Product $product, Thumbnail $thumbnail)
    {
        if ((int) $thumbnail->product_id !== (int) $product->id) {
            abort(404);
        }
        if ($thumbnail->thumbnail) {
            Storage::disk('public')->delete($thumbnail->thumbnail);
        }
        $thumbnail->delete();

        return back()->with('info', 'Thumbnail removed.');
    }

    public function deleteProduct(Product $product)
    {
        if ($product->preview) {
            Storage::disk('public')->delete($product->preview);
        }
        if ($product->og_image) {
            Storage::disk('public')->delete($product->og_image);
        }
        foreach ($product->thumbnails as $thumb) {
            if ($thumb->thumbnail) {
                Storage::disk('public')->delete($thumb->thumbnail);
            }
        }
        $product->delete();

        return back()->with('info', 'Product deleted.');
    }

    // --- Units of Measure ---
    public function units()
    {
        return Inertia::render('Admin/Units', [
            'units' => Unit::orderBy('unit_name')->get(),
            'trashed' => Unit::onlyTrashed()->latest('deleted_at')->get(),
        ]);
    }

    public function storeUnit(Request $request)
    {
        $data = $request->validate([
            'unit_name' => ['required', 'string', 'max:60', Rule::unique('units', 'unit_name')],
            'short_code' => ['nullable', 'string', 'max:20'],
            'remarks' => ['nullable', 'string', 'max:500'],
        ]);

        Unit::create([
            'unit_name' => trim($data['unit_name']),
            'short_code' => $data['short_code'] ? trim($data['short_code']) : null,
            'remarks' => $data['remarks'] ?? null,
        ]);

        return back()->with('success', 'Unit added.');
    }

    public function updateUnit(Request $request, Unit $unit)
    {
        $data = $request->validate([
            'unit_name' => ['required', 'string', 'max:60', Rule::unique('units', 'unit_name')->ignore($unit->id)],
            'short_code' => ['nullable', 'string', 'max:20'],
            'remarks' => ['nullable', 'string', 'max:500'],
        ]);

        $unit->update([
            'unit_name' => trim($data['unit_name']),
            'short_code' => $data['short_code'] ? trim($data['short_code']) : null,
            'remarks' => $data['remarks'] ?? null,
        ]);

        return back()->with('success', 'Unit updated.');
    }

    public function trashUnit(Unit $unit)
    {
        $unit->delete();

        return back()->with('info', 'Unit moved to trash.');
    }

    public function restoreUnit(int $id)
    {
        Unit::onlyTrashed()->findOrFail($id)->restore();

        return back()->with('success', 'Unit restored.');
    }

    public function forceDeleteUnit(int $id)
    {
        Unit::onlyTrashed()->findOrFail($id)->forceDelete();

        return back()->with('info', 'Unit permanently deleted.');
    }

    // --- Dynamic Discounts ---
    public function discounts()
    {
        return Inertia::render('Admin/Discounts', [
            'discounts' => Discount::latest()->get(),
            'trashed' => Discount::onlyTrashed()->latest('deleted_at')->get(),
            'today' => now()->toDateString(),
        ]);
    }

    private function syncProductsForDiscount(Discount $discount): void
    {
        $discount->products()->get()->each(function (Product $product) use ($discount) {
            $computed = $discount->computeDiscountedPrice((int) $product->price);
            $product->update([
                'discount' => $computed['discount_percent'],
                'after_discount' => $computed['after_discount'],
            ]);
        });
    }

    public function storeDiscount(Request $request)
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:100', Rule::unique('discounts', 'name')],
            'type' => ['required', 'in:1,2'],
            'value' => ['required', 'integer', 'min:1'],
            'start_date' => ['nullable', 'date'],
            'end_date' => ['nullable', 'date', 'after_or_equal:start_date'],
            'is_active' => ['boolean'],
            'remarks' => ['nullable', 'string', 'max:500'],
        ]);

        Discount::create([
            'name' => trim($data['name']),
            'type' => (int) $data['type'],
            'value' => (int) $data['type'] === 1 ? min(100, (int) $data['value']) : (int) $data['value'],
            'start_date' => $data['start_date'] ?? null,
            'end_date' => $data['end_date'] ?? null,
            'is_active' => (bool) ($data['is_active'] ?? true),
            'remarks' => $data['remarks'] ?? null,
        ]);

        return back()->with('success', 'Discount rule created.');
    }

    public function updateDiscount(Request $request, Discount $discount)
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:100', Rule::unique('discounts', 'name')->ignore($discount->id)],
            'type' => ['required', 'in:1,2'],
            'value' => ['required', 'integer', 'min:1'],
            'start_date' => ['nullable', 'date'],
            'end_date' => ['nullable', 'date', 'after_or_equal:start_date'],
            'is_active' => ['boolean'],
            'remarks' => ['nullable', 'string', 'max:500'],
        ]);

        $discount->update([
            'name' => trim($data['name']),
            'type' => (int) $data['type'],
            'value' => (int) $data['type'] === 1 ? min(100, (int) $data['value']) : (int) $data['value'],
            'start_date' => $data['start_date'] ?? null,
            'end_date' => $data['end_date'] ?? null,
            'is_active' => (bool) ($data['is_active'] ?? true),
            'remarks' => $data['remarks'] ?? null,
        ]);

        $this->syncProductsForDiscount($discount);

        return back()->with('success', 'Discount rule updated and product prices synced.');
    }

    public function trashDiscount(Discount $discount)
    {
        $discount->delete();

        return back()->with('info', 'Discount moved to trash.');
    }

    public function restoreDiscount(int $id)
    {
        $discount = Discount::onlyTrashed()->findOrFail($id);
        $discount->restore();
        $this->syncProductsForDiscount($discount);

        return back()->with('success', 'Discount restored.');
    }

    public function forceDeleteDiscount(int $id)
    {
        $discount = Discount::onlyTrashed()->findOrFail($id);
        Product::where('discount_id', $discount->id)->get()->each(function (Product $p) {
            $p->update(['discount_id' => null, 'discount' => 0, 'after_discount' => $p->price]);
        });
        $discount->forceDelete();

        return back()->with('info', 'Discount permanently deleted.');
    }

    // --- Reviews Management ---
    public function reviews()
    {
        $reviews = OrderProduct::with(['product:id,product_name,slug', 'user:id,name,email'])
            ->whereNotNull('review')
            ->latest()
            ->get();

        return Inertia::render('Admin/Reviews', [
            'reviews' => $reviews,
        ]);
    }

    public function updateReview(Request $request, OrderProduct $orderProduct)
    {
        $data = $request->validate([
            'star' => ['required', 'integer', 'min:1', 'max:5'],
            'review' => ['required', 'string', 'max:1000'],
            'is_approved' => ['required', 'boolean'],
            'admin_reply' => ['nullable', 'string', 'max:1000'],
        ]);

        $orderProduct->update([
            'star' => (int) $data['star'],
            'review' => trim($data['review']),
            'is_approved' => (bool) $data['is_approved'],
            'admin_reply' => $data['admin_reply'] ? trim($data['admin_reply']) : null,
        ]);

        return back()->with('success', 'Review updated.');
    }

    public function toggleReview(OrderProduct $orderProduct)
    {
        $orderProduct->update(['is_approved' => !$orderProduct->is_approved]);

        return back()->with('info', $orderProduct->is_approved ? 'Review approved.' : 'Review hidden.');
    }

    public function deleteReview(OrderProduct $orderProduct)
    {
        $orderProduct->update([
            'review' => null,
            'star' => null,
            'admin_reply' => null,
            'is_approved' => true,
        ]);

        return back()->with('info', 'Review deleted.');
    }

    // --- Wishlists Management ---
    public function wishlists()
    {
        $items = Wishlist::with(['user:id,name,email', 'product:id,product_name,slug,after_discount,price,discount'])
            ->latest()
            ->get();

        $popular = Wishlist::selectRaw('product_id, COUNT(*) as saves')
            ->groupBy('product_id')
            ->orderByDesc('saves')
            ->with('product:id,product_name,slug,after_discount')
            ->take(10)
            ->get();

        return Inertia::render('Admin/Wishlists', [
            'wishlists' => $items,
            'popular' => $popular,
        ]);
    }

    public function deleteWishlist(Wishlist $wishlist)
    {
        $wishlist->delete();

        return back()->with('info', 'Wishlist entry removed.');
    }

    // --- SEO & Page Meta Settings ---
    public function seoSettings()
    {
        return Inertia::render('Admin/SeoSettings', [
            'settings' => SeoSetting::orderBy('id')->get(),
        ]);
    }

    public function updateSeoSetting(Request $request, string $pageKey)
    {
        $setting = SeoSetting::where('page_key', $pageKey)->firstOrFail();

        $data = $request->validate([
            'meta_title' => ['nullable', 'string', 'max:160'],
            'meta_keywords' => ['nullable', 'string', 'max:500'],
            'meta_description' => ['nullable', 'string', 'max:1000'],
            'og_title' => ['nullable', 'string', 'max:160'],
            'og_description' => ['nullable', 'string', 'max:1000'],
            'og_image' => ['nullable', 'image', 'max:4096'],
            'content_html' => ['nullable', 'string'],
        ]);

        $ogImage = $setting->og_image;
        if ($request->hasFile('og_image')) {
            if ($setting->og_image) {
                Storage::disk('public')->delete($setting->og_image);
            }
            $ogImage = $request->file('og_image')->store('seo', 'public');
        }

        $setting->update([
            'meta_title' => $data['meta_title'] ?? null,
            'meta_keywords' => $data['meta_keywords'] ?? null,
            'meta_description' => $data['meta_description'] ?? null,
            'og_title' => $data['og_title'] ?? null,
            'og_description' => $data['og_description'] ?? null,
            'og_image' => $ogImage,
            'content_html' => $this->sanitizeRichHtml($data['content_html'] ?? null),
        ]);

        return back()->with('success', "{$setting->page_label} SEO settings updated.");
    }

    // --- Homepage Sliders / Banners ---
    private function sanitizeBannerLink(?string $url): ?string
    {
        $trimmed = trim((string) $url);
        if ($trimmed === '') {
            return null;
        }
        if (str_starts_with($trimmed, '/') || str_starts_with($trimmed, '#')) {
            return $trimmed;
        }
        $scheme = strtolower((string) parse_url($trimmed, PHP_URL_SCHEME));
        if (in_array($scheme, ['http', 'https'], true) && filter_var($trimmed, FILTER_VALIDATE_URL)) {
            return $trimmed;
        }
        return null;
    }

    private function storeSliderImage(Request $request, string $title, ?string $existing = null): ?string
    {
        if (!$request->hasFile('image')) {
            return $existing;
        }
        if ($existing) {
            Storage::disk('public')->delete($existing);
        }
        $safeName = str_replace(['/', '\\', '..', ' '], '-', $title);
        $randomName = Str::lower(Str::slug($safeName) ?: 'slider') . '-' . random_int(10000, 99999);
        $file = $request->file('image');
        $fileName = $randomName . '.' . $file->extension();

        return $file->storeAs('sliders', $fileName, 'public');
    }

    public function sliders()
    {
        return Inertia::render('Admin/Sliders', [
            'sliders' => HomeSlider::orderBy('sort_order')->orderBy('id')->get(),
            'trashed' => HomeSlider::onlyTrashed()->latest('deleted_at')->get(),
        ]);
    }

    public function storeSlider(Request $request)
    {
        $data = $request->validate([
            'badge_text' => ['nullable', 'string', 'max:80'],
            'title' => ['required', 'string', 'max:160'],
            'subtitle' => ['nullable', 'string', 'max:1000'],
            'image' => ['nullable', 'image', 'max:4096'],
            'button_text' => ['nullable', 'string', 'max:60'],
            'button_link' => ['nullable', 'string', 'max:255'],
            'secondary_button_text' => ['nullable', 'string', 'max:60'],
            'secondary_button_link' => ['nullable', 'string', 'max:255'],
            'sort_order' => ['nullable', 'integer', 'min:0', 'max:9999'],
            'is_active' => ['boolean'],
            'remarks' => ['nullable', 'string', 'max:500'],
        ]);

        $primaryLink = $this->sanitizeBannerLink($data['button_link'] ?? null);
        $secondaryLink = $this->sanitizeBannerLink($data['secondary_button_link'] ?? null);
        if (!empty($data['button_link']) && $primaryLink === null) {
            return back()->withErrors(['button_link' => 'Use a relative path (like /shop) or a valid http(s) URL.']);
        }
        if (!empty($data['secondary_button_link']) && $secondaryLink === null) {
            return back()->withErrors(['secondary_button_link' => 'Use a relative path (like /about) or a valid http(s) URL.']);
        }

        $imagePath = $this->storeSliderImage($request, $data['title']);

        HomeSlider::create([
            'badge_text' => $data['badge_text'] ? trim($data['badge_text']) : null,
            'title' => trim($data['title']),
            'subtitle' => $data['subtitle'] ? trim($data['subtitle']) : null,
            'image' => $imagePath,
            'button_text' => $data['button_text'] ? trim($data['button_text']) : null,
            'button_link' => $primaryLink,
            'secondary_button_text' => $data['secondary_button_text'] ? trim($data['secondary_button_text']) : null,
            'secondary_button_link' => $secondaryLink,
            'sort_order' => (int) ($data['sort_order'] ?? 0),
            'is_active' => (bool) ($data['is_active'] ?? true),
            'remarks' => $data['remarks'] ? trim($data['remarks']) : null,
        ]);

        return back()->with('success', 'Homepage slider added.');
    }

    public function updateSlider(Request $request, HomeSlider $slider)
    {
        $data = $request->validate([
            'badge_text' => ['nullable', 'string', 'max:80'],
            'title' => ['required', 'string', 'max:160'],
            'subtitle' => ['nullable', 'string', 'max:1000'],
            'image' => ['nullable', 'image', 'max:4096'],
            'button_text' => ['nullable', 'string', 'max:60'],
            'button_link' => ['nullable', 'string', 'max:255'],
            'secondary_button_text' => ['nullable', 'string', 'max:60'],
            'secondary_button_link' => ['nullable', 'string', 'max:255'],
            'sort_order' => ['nullable', 'integer', 'min:0', 'max:9999'],
            'is_active' => ['boolean'],
            'remarks' => ['nullable', 'string', 'max:500'],
        ]);

        $primaryLink = $this->sanitizeBannerLink($data['button_link'] ?? null);
        $secondaryLink = $this->sanitizeBannerLink($data['secondary_button_link'] ?? null);
        if (!empty($data['button_link']) && $primaryLink === null) {
            return back()->withErrors(['button_link' => 'Use a relative path (like /shop) or a valid http(s) URL.']);
        }
        if (!empty($data['secondary_button_link']) && $secondaryLink === null) {
            return back()->withErrors(['secondary_button_link' => 'Use a relative path (like /about) or a valid http(s) URL.']);
        }

        $imagePath = $this->storeSliderImage($request, $data['title'], $slider->image);

        $slider->update([
            'badge_text' => $data['badge_text'] ? trim($data['badge_text']) : null,
            'title' => trim($data['title']),
            'subtitle' => $data['subtitle'] ? trim($data['subtitle']) : null,
            'image' => $imagePath,
            'button_text' => $data['button_text'] ? trim($data['button_text']) : null,
            'button_link' => $primaryLink,
            'secondary_button_text' => $data['secondary_button_text'] ? trim($data['secondary_button_text']) : null,
            'secondary_button_link' => $secondaryLink,
            'sort_order' => (int) ($data['sort_order'] ?? 0),
            'is_active' => (bool) ($data['is_active'] ?? true),
            'remarks' => $data['remarks'] ? trim($data['remarks']) : null,
        ]);

        return back()->with('success', 'Homepage slider updated.');
    }

    public function trashSlider(HomeSlider $slider)
    {
        $slider->delete();

        return back()->with('info', 'Slider moved to trash.');
    }

    public function restoreSlider(int $id)
    {
        HomeSlider::onlyTrashed()->findOrFail($id)->restore();

        return back()->with('success', 'Slider restored.');
    }

    public function forceDeleteSlider(int $id)
    {
        $slider = HomeSlider::onlyTrashed()->findOrFail($id);
        if ($slider->image) {
            Storage::disk('public')->delete($slider->image);
        }
        $slider->forceDelete();

        return back()->with('info', 'Slider permanently deleted.');
    }

    // --- Gender Groups ---
    public function genderGroups()
    {
        return Inertia::render('Admin/GenderGroups', [
            'genderGroups' => GenderGroup::orderBy('group_name')->get(),
            'trashed' => GenderGroup::onlyTrashed()->latest('deleted_at')->get(),
        ]);
    }

    public function storeGenderGroup(Request $request)
    {
        $data = $request->validate([
            'group_name' => ['required', 'string', 'max:60', Rule::unique('gender_groups', 'group_name')],
            'remarks' => ['nullable', 'string', 'max:500'],
        ]);

        GenderGroup::create([
            'group_name' => trim($data['group_name']),
            'remarks' => $data['remarks'] ?? null,
        ]);

        return back()->with('success', 'Gender group added.');
    }

    public function updateGenderGroup(Request $request, GenderGroup $genderGroup)
    {
        $data = $request->validate([
            'group_name' => ['required', 'string', 'max:60', Rule::unique('gender_groups', 'group_name')->ignore($genderGroup->id)],
            'remarks' => ['nullable', 'string', 'max:500'],
        ]);

        $genderGroup->update([
            'group_name' => trim($data['group_name']),
            'remarks' => $data['remarks'] ?? null,
        ]);

        return back()->with('success', 'Gender group updated.');
    }

    public function trashGenderGroup(GenderGroup $genderGroup)
    {
        $genderGroup->delete();

        return back()->with('info', 'Gender group moved to trash.');
    }

    public function restoreGenderGroup(int $id)
    {
        GenderGroup::onlyTrashed()->findOrFail($id)->restore();

        return back()->with('success', 'Gender group restored.');
    }

    public function forceDeleteGenderGroup(int $id)
    {
        $group = GenderGroup::onlyTrashed()->findOrFail($id);
        if ($group->sizes()->withTrashed()->exists()) {
            return back()->with('error', 'Cannot permanently delete this group while sizes are assigned to it.');
        }
        $group->forceDelete();

        return back()->with('info', 'Gender group permanently deleted.');
    }

    // --- Variations & Inventory ---
    public function variations()
    {
        return Inertia::render('Admin/Variations', [
            'colors' => Color::latest()->get(),
            'trashedColors' => Color::onlyTrashed()->latest('deleted_at')->get(),
            'sizes' => Size::with('genderGroup')->latest()->get(),
            'trashedSizes' => Size::onlyTrashed()->with('genderGroup')->latest('deleted_at')->get(),
            'genderGroups' => GenderGroup::orderBy('group_name')->get(),
        ]);
    }

    public function storeColor(Request $request)
    {
        $data = $request->validate([
            'color_name' => ['required', 'string', 'max:60', Rule::unique('colors', 'color_name')],
            'color_code' => ['required', 'regex:/^#[0-9a-fA-F]{3,8}$/'],
        ]);
        Color::create($data);

        return back()->with('success', 'Color added.');
    }

    public function updateColor(Request $request, Color $color)
    {
        $data = $request->validate([
            'color_name' => ['required', 'string', 'max:60', Rule::unique('colors', 'color_name')->ignore($color->id)],
            'color_code' => ['required', 'regex:/^#[0-9a-fA-F]{3,8}$/'],
        ]);
        $color->update($data);

        return back()->with('success', 'Color updated.');
    }

    public function trashColor(Color $color)
    {
        $color->delete();

        return back()->with('info', 'Color moved to trash.');
    }

    public function restoreColor(int $id)
    {
        Color::onlyTrashed()->findOrFail($id)->restore();

        return back()->with('success', 'Color restored.');
    }

    public function forceDeleteColor(int $id)
    {
        Color::onlyTrashed()->findOrFail($id)->forceDelete();

        return back()->with('info', 'Color permanently deleted.');
    }

    public function storeSize(Request $request)
    {
        $groupId = (int) $request->input('gender_group_id');
        $data = $request->validate([
            'gender_group_id' => ['required', 'exists:gender_groups,id'],
            'size_name' => [
                'required',
                'string',
                'max:40',
                Rule::unique('sizes', 'size_name')->where(
                    fn ($query) => $query->where('gender_group_id', $groupId)
                ),
            ],
            'remarks' => ['nullable', 'string', 'max:500'],
        ], [
            'size_name.unique' => 'This size already exists in the selected group.',
        ]);
        Size::create([
            'gender_group_id' => (int) $data['gender_group_id'],
            'size_name' => trim($data['size_name']),
            'remarks' => $data['remarks'] ?? null,
        ]);

        return back()->with('success', 'Size added.');
    }

    public function updateSize(Request $request, Size $size)
    {
        $groupId = (int) $request->input('gender_group_id');
        $data = $request->validate([
            'gender_group_id' => ['required', 'exists:gender_groups,id'],
            'size_name' => [
                'required',
                'string',
                'max:40',
                Rule::unique('sizes', 'size_name')
                    ->where(fn ($query) => $query->where('gender_group_id', $groupId))
                    ->ignore($size->id),
            ],
            'remarks' => ['nullable', 'string', 'max:500'],
        ], [
            'size_name.unique' => 'This size already exists in the selected group.',
        ]);
        $size->update([
            'gender_group_id' => (int) $data['gender_group_id'],
            'size_name' => trim($data['size_name']),
            'remarks' => $data['remarks'] ?? null,
        ]);

        return back()->with('success', 'Size updated.');
    }

    public function trashSize(Size $size)
    {
        $size->delete();

        return back()->with('info', 'Size moved to trash.');
    }

    public function restoreSize(int $id)
    {
        Size::onlyTrashed()->findOrFail($id)->restore();

        return back()->with('success', 'Size restored.');
    }

    public function forceDeleteSize(int $id)
    {
        Size::onlyTrashed()->findOrFail($id)->forceDelete();

        return back()->with('info', 'Size permanently deleted.');
    }

    public function inventory(Product $product)
    {
        $product->load('genderGroup');

        return Inertia::render('Admin/Inventory', [
            'product' => $product,
            'inventories' => Inventory::with(['color', 'size.genderGroup'])->where('product_id', $product->id)->get(),
            'colors' => Color::all(),
            'sizes' => Size::with('genderGroup')->get(),
        ]);
    }

    public function storeInventory(Request $request, Product $product)
    {
        $data = $request->validate([
            'color_id' => ['required', 'exists:colors,id'],
            'size_id' => ['required', 'exists:sizes,id'],
            'quantity' => ['required', 'integer', 'min:1'],
        ]);

        $inv = Inventory::firstOrCreate(
            ['product_id' => $product->id, 'color_id' => $data['color_id'], 'size_id' => $data['size_id']],
            ['quantity' => 0]
        );
        $inv->increment('quantity', $data['quantity']);

        ItemLedger::create([
            'product_id' => $product->id,
            'color_id' => $data['color_id'],
            'size_id' => $data['size_id'],
            'quantity_stockin' => $data['quantity'],
            'quantity_stockout' => 0,
        ]);

        return back()->with('success', 'Stock updated and logged.');
    }

    // --- Coupons ---
    public function coupons()
    {
        return Inertia::render('Admin/Coupons', [
            'coupons' => Coupon::latest()->get(),
            'today' => now()->toDateString(),
        ]);
    }

    public function storeCoupon(Request $request)
    {
        $data = $request->validate([
            'coupon_code' => ['required', 'string', 'max:40', 'unique:coupons,coupon_code'],
            'type' => ['required', 'in:1,2'],
            'discount' => ['required', 'integer', 'min:1'],
            'validity' => ['required', 'date'],
        ]);
        $data['coupon_code'] = strtoupper($data['coupon_code']);
        Coupon::create($data);

        return back()->with('success', 'Coupon created.');
    }

    public function deleteCoupon(Coupon $coupon)
    {
        $coupon->delete();

        return back();
    }

    // --- Orders ---
    public function orders()
    {
        return Inertia::render('Admin/Orders', [
            'orders' => Order::with('billing')->latest()->get(),
        ]);
    }

    public function updateOrderStatus(Request $request, Order $order)
    {
        $data = $request->validate(['order_status' => ['required', 'integer', 'min:1', 'max:6']]);
        $order->update($data);

        return back()->with('success', "Order {$order->order_code} updated.");
    }

    // --- FAQs ---
    public function faqs()
    {
        return Inertia::render('Admin/Faqs', ['faqs' => Faq::latest()->get()]);
    }

    public function storeFaq(Request $request)
    {
        $data = $request->validate([
            'question' => ['required', 'string', 'max:255'],
            'answer' => ['required', 'string'],
        ]);
        Faq::create($data);

        return back()->with('success', 'FAQ added.');
    }

    public function deleteFaq(Faq $faq)
    {
        $faq->delete();

        return back();
    }

    // --- Users ---
    public function users()
    {
        return Inertia::render('Admin/Users', [
            'users' => User::select('id', 'name', 'email', 'role', 'is_admin', 'created_at')->latest()->get(),
        ]);
    }

    public function storeUser(Request $request)
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'unique:users,email'],
            'password' => ['required', 'string', 'min:6'],
            'role' => ['required', 'in:admin,editor,customer'],
        ]);
        User::create([
            'name' => $data['name'],
            'email' => $data['email'],
            'password' => Hash::make($data['password']),
            'role' => $data['role'],
            'is_admin' => in_array($data['role'], ['admin', 'editor'], true),
        ]);

        return back()->with('success', 'User created.');
    }

    public function deleteUser(Request $request, User $user)
    {
        if ($user->id === $request->user()->id) {
            return back()->with('error', 'You cannot delete your own account.');
        }
        $user->delete();

        return back()->with('info', 'User deleted.');
    }
}
