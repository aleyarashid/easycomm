<?php

use App\Http\Controllers\Admin\AdminController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\CartController;
use App\Http\Controllers\CheckoutController;
use App\Http\Controllers\CustomerOrderController;
use App\Http\Controllers\FrontendController;
use App\Http\Controllers\WishlistController;
use Illuminate\Support\Facades\Route;

// Storefront
Route::get('/', [FrontendController::class, 'index'])->name('home');
Route::get('/about', [FrontendController::class, 'about'])->name('about');
Route::get('/shop', [FrontendController::class, 'catalog'])->name('shop.catalog');
Route::get('/product/{slug}', [FrontendController::class, 'show'])->name('product.show');
Route::get('/faq', [FrontendController::class, 'faq'])->name('faq');

// Auth
Route::middleware('guest')->group(function () {
    Route::get('/login', [AuthController::class, 'showLogin'])->name('login');
    Route::post('/login', [AuthController::class, 'login']);
    Route::get('/register', [AuthController::class, 'showRegister'])->name('register');
    Route::post('/register', [AuthController::class, 'register']);
});
Route::post('/logout', [AuthController::class, 'logout'])->middleware('auth')->name('logout');

// Authenticated Customer Routes
Route::middleware('auth')->group(function () {
    Route::get('/cart', [CartController::class, 'index'])->name('cart.index');
    Route::post('/cart', [CartController::class, 'store'])->name('cart.store');
    Route::patch('/cart/{cart}', [CartController::class, 'update'])->name('cart.update');
    Route::delete('/cart/{cart}', [CartController::class, 'destroy'])->name('cart.destroy');

    Route::get('/checkout', [CheckoutController::class, 'index'])->name('checkout.index');
    Route::post('/checkout', [CheckoutController::class, 'store'])->name('checkout.store');

    Route::get('/orders', [CustomerOrderController::class, 'index'])->name('orders.index');
    Route::get('/orders/{order}/success', [CustomerOrderController::class, 'success'])->name('orders.success');
    Route::get('/orders/{order}/invoice', [CustomerOrderController::class, 'invoice'])->name('orders.invoice');
    Route::post('/reviews/{orderProduct}', [CustomerOrderController::class, 'storeReview'])->name('reviews.store');
    Route::get('/wishlist', [WishlistController::class, 'index'])->name('wishlist.index');
    Route::post('/wishlist/toggle', [WishlistController::class, 'toggle'])->name('wishlist.toggle');
    Route::delete('/wishlist/{product}', [WishlistController::class, 'destroy'])->name('wishlist.destroy');

    Route::patch('/profile', [CustomerOrderController::class, 'updateProfile'])->name('profile.update');
});

// Admin Panel
Route::middleware(['auth', 'admin'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('/', [AdminController::class, 'dashboard'])->name('dashboard');

    Route::get('/categories', [AdminController::class, 'categories'])->name('categories');
    Route::post('/categories', [AdminController::class, 'storeCategory']);
    Route::put('/categories/{category}', [AdminController::class, 'updateCategory']);
    Route::delete('/categories/{category}', [AdminController::class, 'trashCategory']);
    Route::post('/categories/{id}/restore', [AdminController::class, 'restoreCategory']);
    Route::delete('/categories/{id}/force', [AdminController::class, 'forceDeleteCategory']);

    Route::get('/subcategories', [AdminController::class, 'subcategories'])->name('subcategories');
    Route::post('/subcategories', [AdminController::class, 'storeSubcategory']);
    Route::put('/subcategories/{subcategory}', [AdminController::class, 'updateSubcategory']);
    Route::delete('/subcategories/{subcategory}', [AdminController::class, 'trashSubcategory']);
    Route::post('/subcategories/{id}/restore', [AdminController::class, 'restoreSubcategory']);
    Route::delete('/subcategories/{id}/force', [AdminController::class, 'forceDeleteSubcategory']);

    Route::get('/products', [AdminController::class, 'products'])->name('products');
    Route::post('/products', [AdminController::class, 'storeProduct']);
    Route::put('/products/{product}', [AdminController::class, 'updateProduct']);
    Route::delete('/products/{product}', [AdminController::class, 'deleteProduct']);
    Route::delete('/products/{product}/thumbnails/{thumbnail}', [AdminController::class, 'deleteProductThumbnail']);
    Route::get('/products/{product}/inventory', [AdminController::class, 'inventory'])->name('products.inventory');
    Route::post('/products/{product}/inventory', [AdminController::class, 'storeInventory']);

    Route::get('/units', [AdminController::class, 'units'])->name('units');
    Route::post('/units', [AdminController::class, 'storeUnit']);
    Route::put('/units/{unit}', [AdminController::class, 'updateUnit']);
    Route::delete('/units/{unit}', [AdminController::class, 'trashUnit']);
    Route::post('/units/{id}/restore', [AdminController::class, 'restoreUnit']);
    Route::delete('/units/{id}/force', [AdminController::class, 'forceDeleteUnit']);

    Route::get('/discounts', [AdminController::class, 'discounts'])->name('discounts');
    Route::post('/discounts', [AdminController::class, 'storeDiscount']);
    Route::put('/discounts/{discount}', [AdminController::class, 'updateDiscount']);
    Route::delete('/discounts/{discount}', [AdminController::class, 'trashDiscount']);
    Route::post('/discounts/{id}/restore', [AdminController::class, 'restoreDiscount']);
    Route::delete('/discounts/{id}/force', [AdminController::class, 'forceDeleteDiscount']);

    Route::get('/reviews', [AdminController::class, 'reviews'])->name('reviews');
    Route::put('/reviews/{orderProduct}', [AdminController::class, 'updateReview']);
    Route::patch('/reviews/{orderProduct}/toggle', [AdminController::class, 'toggleReview']);
    Route::delete('/reviews/{orderProduct}', [AdminController::class, 'deleteReview']);

    Route::get('/wishlists', [AdminController::class, 'wishlists'])->name('wishlists');
    Route::delete('/wishlists/{wishlist}', [AdminController::class, 'deleteWishlist']);

    Route::get('/seo-settings', [AdminController::class, 'seoSettings'])->name('seo-settings');
    Route::put('/seo-settings/{pageKey}', [AdminController::class, 'updateSeoSetting']);

    Route::get('/sliders', [AdminController::class, 'sliders'])->name('sliders');
    Route::post('/sliders', [AdminController::class, 'storeSlider']);
    Route::put('/sliders/{slider}', [AdminController::class, 'updateSlider']);
    Route::delete('/sliders/{slider}', [AdminController::class, 'trashSlider']);
    Route::post('/sliders/{id}/restore', [AdminController::class, 'restoreSlider']);
    Route::delete('/sliders/{id}/force', [AdminController::class, 'forceDeleteSlider']);

    Route::get('/gender-groups', [AdminController::class, 'genderGroups'])->name('gender-groups');
    Route::post('/gender-groups', [AdminController::class, 'storeGenderGroup']);
    Route::put('/gender-groups/{genderGroup}', [AdminController::class, 'updateGenderGroup']);
    Route::delete('/gender-groups/{genderGroup}', [AdminController::class, 'trashGenderGroup']);
    Route::post('/gender-groups/{id}/restore', [AdminController::class, 'restoreGenderGroup']);
    Route::delete('/gender-groups/{id}/force', [AdminController::class, 'forceDeleteGenderGroup']);

    Route::get('/variations', [AdminController::class, 'variations'])->name('variations');
    Route::post('/colors', [AdminController::class, 'storeColor']);
    Route::put('/colors/{color}', [AdminController::class, 'updateColor']);
    Route::delete('/colors/{color}', [AdminController::class, 'trashColor']);
    Route::post('/colors/{id}/restore', [AdminController::class, 'restoreColor']);
    Route::delete('/colors/{id}/force', [AdminController::class, 'forceDeleteColor']);
    Route::post('/sizes', [AdminController::class, 'storeSize']);
    Route::put('/sizes/{size}', [AdminController::class, 'updateSize']);
    Route::delete('/sizes/{size}', [AdminController::class, 'trashSize']);
    Route::post('/sizes/{id}/restore', [AdminController::class, 'restoreSize']);
    Route::delete('/sizes/{id}/force', [AdminController::class, 'forceDeleteSize']);

    Route::get('/coupons', [AdminController::class, 'coupons'])->name('coupons');
    Route::post('/coupons', [AdminController::class, 'storeCoupon']);
    Route::delete('/coupons/{coupon}', [AdminController::class, 'deleteCoupon']);

    Route::get('/orders', [AdminController::class, 'orders'])->name('orders');
    Route::patch('/orders/{order}/status', [AdminController::class, 'updateOrderStatus']);

    Route::get('/faqs', [AdminController::class, 'faqs'])->name('faqs');
    Route::post('/faqs', [AdminController::class, 'storeFaq']);
    Route::delete('/faqs/{faq}', [AdminController::class, 'deleteFaq']);

    Route::get('/users', [AdminController::class, 'users'])->name('users');
    Route::post('/users', [AdminController::class, 'storeUser']);
    Route::delete('/users/{user}', [AdminController::class, 'deleteUser']);
});
