<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Color;
use App\Models\Coupon;
use App\Models\Faq;
use App\Models\GenderGroup;
use App\Models\Inventory;
use App\Models\ItemLedger;
use App\Models\Order;
use App\Models\Product;
use App\Models\Size;
use App\Models\Subcategory;
use App\Models\User;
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

    // --- Products ---
    public function products()
    {
        $products = Product::with(['category', 'subcategory', 'genderGroup'])
            ->withSum('inventories as stock', 'quantity')
            ->latest()
            ->get();

        return Inertia::render('Admin/Products', [
            'products' => $products,
            'categories' => Category::orderBy('category_name')->get(),
            'subcategories' => Subcategory::all(),
            'genderGroups' => GenderGroup::orderBy('group_name')->get(),
        ]);
    }

    public function storeProduct(Request $request)
    {
        $data = $request->validate([
            'product_name' => ['required', 'string', 'max:160'],
            'category_id' => ['required', 'exists:categories,id'],
            'subcategory_id' => ['nullable', 'exists:subcategories,id'],
            'gender_group_id' => ['nullable', 'exists:gender_groups,id'],
            'price' => ['required', 'integer', 'min:0'],
            'discount' => ['nullable', 'integer', 'min:0', 'max:100'],
            'brand' => ['nullable', 'string', 'max:80'],
            'short_desp' => ['required', 'string', 'max:255'],
            'long_desp' => ['nullable', 'string'],
            'additional_info' => ['nullable', 'string'],
            'preview' => ['nullable', 'image', 'max:4096'],
        ]);

        $cat = Category::findOrFail($data['category_id']);
        $discount = (int) ($data['discount'] ?? 0);
        $preview = $request->hasFile('preview')
            ? $request->file('preview')->store('products', 'public')
            : null;

        Product::create([
            ...$data,
            'discount' => $discount,
            'after_discount' => (int) round($data['price'] - ($data['price'] * $discount / 100)),
            'preview' => $preview,
            'slug' => Str::slug($data['product_name']).'-'.random_int(10000, 99999),
            'sku' => strtoupper(Str::substr($cat->category_name, 0, 3)).'-'.random_int(100000, 999999),
        ]);

        return back()->with('success', 'Product created.');
    }

    public function deleteProduct(Product $product)
    {
        if ($product->preview) {
            Storage::disk('public')->delete($product->preview);
        }
        $product->delete();

        return back()->with('info', 'Product deleted.');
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
