<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use App\Models\{Category, Subcategory, GenderGroup, Unit, Discount, SeoSetting, HomeSlider, Color, Size, Product, Inventory, ItemLedger, Coupon, Country, City, Faq, User};

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'admin@easycommerce.local'],
            ['name' => 'Store Admin', 'password' => Hash::make('admin123'), 'role' => 'admin', 'is_admin' => true, 'email_verified_at' => now()]
        );

        User::updateOrCreate(
            ['email' => 'customer@easycommerce.local'],
            ['name' => 'Alex Morgan', 'password' => Hash::make('customer123'), 'role' => 'customer', 'is_admin' => false, 'country' => 'United States', 'phone' => '+1 555-0148', 'address' => '420 Market Street, Suite 300', 'email_verified_at' => now()]
        );

        $countries = [
            'United States' => ['New York', 'San Francisco', 'Austin', 'Chicago', 'Seattle'],
            'Bangladesh' => ['Dhaka', 'Chattogram', 'Sylhet', 'Rajshahi', 'Khulna'],
            'United Kingdom' => ['London', 'Manchester', 'Birmingham', 'Edinburgh'],
        ];
        foreach ($countries as $countryName => $cityList) {
            $country = Country::create(['name' => $countryName]);
            foreach ($cityList as $cityName) {
                City::create(['country_id' => $country->id, 'name' => $cityName]);
            }
        }

        $apparel = Category::create(['category_name' => 'Apparel', 'accent' => '#1e3a5f']);
        $footwear = Category::create(['category_name' => 'Footwear', 'accent' => '#0f766e']);
        $electronics = Category::create(['category_name' => 'Electronics', 'accent' => '#334155']);
        $accessories = Category::create(['category_name' => 'Accessories', 'accent' => '#9a3412']);

        $tees = Subcategory::create(['category_id' => $apparel->id, 'subcategory_name' => 'T-Shirts & Tops']);
        $outer = Subcategory::create(['category_id' => $apparel->id, 'subcategory_name' => 'Outerwear']);
        $sneakers = Subcategory::create(['category_id' => $footwear->id, 'subcategory_name' => 'Sneakers']);
        $audio = Subcategory::create(['category_id' => $electronics->id, 'subcategory_name' => 'Audio']);
        $bags = Subcategory::create(['category_id' => $accessories->id, 'subcategory_name' => 'Bags']);

        $navy = Color::create(['color_name' => 'Navy', 'color_code' => '#1e293b']);
        $slate = Color::create(['color_name' => 'Steel Gray', 'color_code' => '#64748b']);
        $crimson = Color::create(['color_name' => 'Crimson', 'color_code' => '#dc143c']);

        $male = GenderGroup::create(['group_name' => 'Male', 'remarks' => "Men's sizing and products"]);
        $female = GenderGroup::create(['group_name' => 'Female', 'remarks' => "Women's sizing and products"]);
        GenderGroup::create(['group_name' => 'Boyz', 'remarks' => "Boys' sizing and products"]);
        GenderGroup::create(['group_name' => 'Girls', 'remarks' => "Girls' sizing and products"]);
        $unisex = GenderGroup::create(['group_name' => 'Unisex', 'remarks' => 'Universal sizing and products']);

        $szM = Size::create(['gender_group_id' => $male->id, 'size_name' => 'M', 'remarks' => "Men's standard medium fit"]);
        $szL = Size::create(['gender_group_id' => $male->id, 'size_name' => 'L', 'remarks' => "Men's standard large fit"]);
        Size::create(['gender_group_id' => $female->id, 'size_name' => 'M', 'remarks' => "Women's standard medium fit"]);
        $szStd = Size::create(['gender_group_id' => $unisex->id, 'size_name' => 'One Size', 'remarks' => 'Adjustable universal sizing']);

        $unitPcs = Unit::create(['unit_name' => 'Piece', 'short_code' => 'pcs', 'remarks' => 'Individual unit item']);
        $unitPair = Unit::create(['unit_name' => 'Pair', 'short_code' => 'pair', 'remarks' => 'Sold as a matching pair']);
        Unit::create(['unit_name' => 'Set', 'short_code' => 'set', 'remarks' => 'Grouped product set']);
        Unit::create(['unit_name' => 'Box', 'short_code' => 'box', 'remarks' => 'Packaged box']);

        $disc10 = Discount::create(['name' => 'Seasonal 10%', 'type' => 1, 'value' => 10, 'is_active' => true, 'remarks' => 'Standard 10% promotional discount']);
        $disc15 = Discount::create(['name' => 'Clearance 15%', 'type' => 1, 'value' => 15, 'is_active' => true, 'remarks' => '15% off selected outerwear']);
        $disc20 = Discount::create(['name' => 'Audio Sale 20%', 'type' => 1, 'value' => 20, 'is_active' => true, 'remarks' => '20% off audio electronics']);
        Discount::create(['name' => 'Flat $15 Off', 'type' => 2, 'value' => 15, 'is_active' => true, 'remarks' => 'Flat $15 discount per item']);

        $products = [
            [$apparel->id, $tees->id, $male->id, $unitPcs->id, $disc10, 'Heavyweight Cotton Crew Tee', 45, 'Northline', 'Soft 240gsm combed organic cotton tee.', 'heavyweight-cotton-crew-tee', 'APP-100101', [$szM, $szL]],
            [$apparel->id, $outer->id, $male->id, $unitPcs->id, $disc15, 'All-Weather Field Jacket', 165, 'Ridgeway', 'Water-resistant breathable shell with zip pockets.', 'all-weather-field-jacket', 'APP-100102', [$szM, $szL]],
            [$footwear->id, $sneakers->id, $unisex->id, $unitPair->id, null, 'Transit Leather Low Sneaker', 120, 'Kestrel', 'Minimal full-grain leather sneaker.', 'transit-leather-low-sneaker', 'FTW-200101', [$szM, $szL]],
            [$electronics->id, $audio->id, $unisex->id, $unitPcs->id, $disc20, 'Studio Wireless Headphones', 220, 'Sonora', 'Active noise cancelling over-ear headphones.', 'studio-wireless-headphones', 'ELC-300101', [$szStd]],
            [$accessories->id, $bags->id, $unisex->id, $unitPcs->id, $disc10, 'Commuter Canvas Backpack', 95, 'Wayfarer', '22L waxed canvas daypack with 16-inch laptop sleeve.', 'commuter-canvas-backpack', 'ACC-400101', [$szStd]],
        ];

        foreach ($products as [$catId, $subId, $groupId, $unitId, $discRule, $name, $price, $brand, $short, $slug, $sku, $sizes]) {
            $computed = $discRule ? $discRule->computeDiscountedPrice($price) : ['discount_percent' => 0, 'after_discount' => $price];
            $p = Product::create([
                'category_id' => $catId,
                'subcategory_id' => $subId,
                'gender_group_id' => $groupId,
                'unit_id' => $unitId,
                'discount_id' => $discRule?->id,
                'product_name' => $name,
                'price' => $price,
                'discount' => $computed['discount_percent'],
                'after_discount' => $computed['after_discount'],
                'brand' => $brand,
                'short_desp' => '<p>' . $short . '</p>',
                'long_desp' => '<p>' . $short . ' Built for durable daily use with thoughtful materials and clean finishing.</p>',
                'additional_info' => '<ul><li>Care: Follow standard garment/device guidelines</li><li>Returns: 30-day unworn return policy</li></ul>',
                'slug' => $slug,
                'sku' => $sku,
                'meta_title' => $name . ' — EasyCommerce',
                'meta_keywords' => strtolower($brand . ', ' . $name . ', easycommerce'),
                'meta_description' => $short,
                'og_title' => $name . ' — ' . $brand,
                'og_description' => $short,
            ]);
            foreach ([$navy, $slate, $crimson] as $c) {
                foreach ($sizes as $s) {
                    $qty = rand(8, 25);
                    Inventory::create(['product_id' => $p->id, 'color_id' => $c->id, 'size_id' => $s->id, 'quantity' => $qty]);
                    ItemLedger::create(['product_id' => $p->id, 'color_id' => $c->id, 'size_id' => $s->id, 'quantity_stockin' => $qty, 'quantity_stockout' => 0]);
                }
            }
        }

        Coupon::create(['coupon_code' => 'SAVE10', 'type' => 1, 'discount' => 10, 'validity' => now()->addMonths(6)->toDateString()]);
        Coupon::create(['coupon_code' => 'FLAT20', 'type' => 2, 'discount' => 20, 'validity' => now()->addMonths(6)->toDateString()]);

        Faq::create(['question' => 'How long does shipping take?', 'answer' => 'Standard shipping arrives in 3–5 business days.']);
        Faq::create(['question' => 'What is your return policy?', 'answer' => 'Unworn items may be returned within 30 days.']);
        Faq::create(['question' => 'How do I use a coupon?', 'answer' => 'Enter SAVE10 or FLAT20 on your cart page before checkout.']);

        HomeSlider::firstOrCreate(
            ['title' => 'Everyday essentials, curated to last.'],
            [
                'badge_text' => 'New Collection',
                'subtitle' => 'Browse apparel, footwear, electronics, and accessories with real-time variant stock, dynamic discounts, and coupon codes.',
                'image' => null,
                'button_text' => 'Shop Catalog',
                'button_link' => '/shop',
                'secondary_button_text' => 'About Us',
                'secondary_button_link' => '/about',
                'sort_order' => 1,
                'is_active' => true,
                'remarks' => 'Primary homepage hero banner',
            ]
        );
        HomeSlider::firstOrCreate(
            ['title' => 'Studio sound built for daily travel.'],
            [
                'badge_text' => 'Audio Sale · 20% Off',
                'subtitle' => 'Active noise cancellation, 38-hour battery life, and multipoint wireless comfort — priced with live promotional discounts.',
                'image' => null,
                'button_text' => 'Shop Electronics',
                'button_link' => '/shop?category_id=' . $electronics->id,
                'secondary_button_text' => 'View Headphones',
                'secondary_button_link' => '/product/studio-wireless-headphones',
                'sort_order' => 2,
                'is_active' => true,
                'remarks' => 'Featured electronics promo slide',
            ]
        );
        HomeSlider::firstOrCreate(
            ['title' => 'Weather-ready layers & leather sneakers.'],
            [
                'badge_text' => 'Seasonal Picks',
                'subtitle' => 'Save up to 15% on outerwear and explore minimal full-grain footwear made for city commutes and weekend miles.',
                'image' => null,
                'button_text' => 'Explore Apparel',
                'button_link' => '/shop?category_id=' . $apparel->id,
                'secondary_button_text' => 'Browse Wishlist',
                'secondary_button_link' => '/wishlist',
                'sort_order' => 3,
                'is_active' => true,
                'remarks' => 'Seasonal apparel and footwear highlight',
            ]
        );
    }
}
