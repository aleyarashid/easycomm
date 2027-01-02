<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('home_sliders')) {
            Schema::create('home_sliders', function (Blueprint $table) {
                $table->id();
                $table->string('badge_text', 80)->nullable();
                $table->string('title', 160);
                $table->text('subtitle')->nullable();
                $table->string('image')->nullable();
                $table->string('button_text', 60)->nullable();
                $table->string('button_link', 255)->nullable();
                $table->string('secondary_button_text', 60)->nullable();
                $table->string('secondary_button_link', 255)->nullable();
                $table->integer('sort_order')->default(0);
                $table->boolean('is_active')->default(true);
                $table->text('remarks')->nullable();
                $table->softDeletes();
                $table->timestamps();
            });
        }

        if (DB::table('home_sliders')->count() === 0) {
            $now = now();
            DB::table('home_sliders')->insert([
                [
                    'badge_text' => 'New Collection',
                    'title' => 'Everyday essentials, curated to last.',
                    'subtitle' => 'Browse apparel, footwear, electronics, and accessories with real-time variant stock, dynamic discounts, and coupon codes.',
                    'image' => null,
                    'button_text' => 'Shop Catalog',
                    'button_link' => '/shop',
                    'secondary_button_text' => 'About Us',
                    'secondary_button_link' => '/about',
                    'sort_order' => 1,
                    'is_active' => true,
                    'remarks' => 'Primary homepage hero banner',
                    'created_at' => $now,
                    'updated_at' => $now,
                ],
                [
                    'badge_text' => 'Audio Sale · 20% Off',
                    'title' => 'Studio sound built for daily travel.',
                    'subtitle' => 'Active noise cancellation, 38-hour battery life, and multipoint wireless comfort — priced with live promotional discounts.',
                    'image' => null,
                    'button_text' => 'Shop Electronics',
                    'button_link' => '/shop?category_id=3',
                    'secondary_button_text' => 'View Headphones',
                    'secondary_button_link' => '/product/studio-wireless-headphones',
                    'sort_order' => 2,
                    'is_active' => true,
                    'remarks' => 'Featured electronics promo slide',
                    'created_at' => $now,
                    'updated_at' => $now,
                ],
                [
                    'badge_text' => 'Seasonal Picks',
                    'title' => 'Weather-ready layers & leather sneakers.',
                    'subtitle' => 'Save up to 15% on outerwear and explore minimal full-grain footwear made for city commutes and weekend miles.',
                    'image' => null,
                    'button_text' => 'Explore Apparel',
                    'button_link' => '/shop?category_id=1',
                    'secondary_button_text' => 'Browse Wishlist',
                    'secondary_button_link' => '/wishlist',
                    'sort_order' => 3,
                    'is_active' => true,
                    'remarks' => 'Seasonal apparel and footwear highlight',
                    'created_at' => $now,
                    'updated_at' => $now,
                ],
            ]);
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('home_sliders');
    }
};
