<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('units')) {
            Schema::create('units', function (Blueprint $table) {
                $table->id();
                $table->string('unit_name', 60)->unique();
                $table->string('short_code', 20)->nullable();
                $table->text('remarks')->nullable();
                $table->timestamps();
                $table->softDeletes();
            });
        }

        if (! Schema::hasTable('discounts')) {
            Schema::create('discounts', function (Blueprint $table) {
                $table->id();
                $table->string('name', 100)->unique();
                $table->unsignedTinyInteger('type')->default(1); // 1 = percentage, 2 = flat amount
                $table->unsignedInteger('value')->default(0);
                $table->date('start_date')->nullable();
                $table->date('end_date')->nullable();
                $table->boolean('is_active')->default(true);
                $table->text('remarks')->nullable();
                $table->timestamps();
                $table->softDeletes();
            });
        }

        if (! Schema::hasTable('seo_settings')) {
            Schema::create('seo_settings', function (Blueprint $table) {
                $table->id();
                $table->string('page_key', 60)->unique();
                $table->string('page_label', 100);
                $table->string('meta_title', 160)->nullable();
                $table->string('meta_keywords', 500)->nullable();
                $table->text('meta_description')->nullable();
                $table->string('og_title', 160)->nullable();
                $table->text('og_description')->nullable();
                $table->string('og_image')->nullable();
                $table->longText('content_html')->nullable();
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('wishlists')) {
            Schema::create('wishlists', function (Blueprint $table) {
                $table->id();
                $table->foreignId('user_id')->constrained()->cascadeOnDelete();
                $table->foreignId('product_id')->constrained()->cascadeOnDelete();
                $table->timestamps();
                $table->unique(['user_id', 'product_id']);
            });
        }

        Schema::table('products', function (Blueprint $table) {
            if (! Schema::hasColumn('products', 'unit_id')) {
                $table->foreignId('unit_id')->nullable()->after('gender_group_id')->constrained('units')->nullOnDelete();
            }
            if (! Schema::hasColumn('products', 'discount_id')) {
                $table->foreignId('discount_id')->nullable()->after('unit_id')->constrained('discounts')->nullOnDelete();
            }
            $table->text('short_desp')->change();
            if (! Schema::hasColumn('products', 'meta_title')) {
                $table->string('meta_title', 160)->nullable()->after('sku');
            }
            if (! Schema::hasColumn('products', 'meta_keywords')) {
                $table->string('meta_keywords', 500)->nullable()->after('meta_title');
            }
            if (! Schema::hasColumn('products', 'meta_description')) {
                $table->text('meta_description')->nullable()->after('meta_keywords');
            }
            if (! Schema::hasColumn('products', 'og_title')) {
                $table->string('og_title', 160)->nullable()->after('meta_description');
            }
            if (! Schema::hasColumn('products', 'og_description')) {
                $table->text('og_description')->nullable()->after('og_title');
            }
            if (! Schema::hasColumn('products', 'og_image')) {
                $table->string('og_image')->nullable()->after('og_description');
            }
        });

        Schema::table('order_products', function (Blueprint $table) {
            if (! Schema::hasColumn('order_products', 'is_approved')) {
                $table->boolean('is_approved')->default(true)->after('star');
            }
            if (! Schema::hasColumn('order_products', 'admin_reply')) {
                $table->text('admin_reply')->nullable()->after('is_approved');
            }
        });

        $now = now();
        $defaultUnits = [
            ['unit_name' => 'Piece', 'short_code' => 'pcs', 'remarks' => 'Individual unit item'],
            ['unit_name' => 'Pair', 'short_code' => 'pair', 'remarks' => 'Sold as a matching pair'],
            ['unit_name' => 'Set', 'short_code' => 'set', 'remarks' => 'Grouped product set'],
            ['unit_name' => 'Box', 'short_code' => 'box', 'remarks' => 'Packaged box'],
            ['unit_name' => 'Kilogram', 'short_code' => 'kg', 'remarks' => 'Measured by weight in kg'],
        ];
        foreach ($defaultUnits as $u) {
            DB::table('units')->updateOrInsert(
                ['unit_name' => $u['unit_name']],
                ['short_code' => $u['short_code'], 'remarks' => $u['remarks'], 'created_at' => $now, 'updated_at' => $now]
            );
        }

        $defaultDiscounts = [
            ['name' => 'Seasonal 10%', 'type' => 1, 'value' => 10, 'is_active' => true, 'remarks' => 'Standard 10% promotional discount'],
            ['name' => 'Clearance 15%', 'type' => 1, 'value' => 15, 'is_active' => true, 'remarks' => '15% off selected outerwear'],
            ['name' => 'Audio Sale 20%', 'type' => 1, 'value' => 20, 'is_active' => true, 'remarks' => '20% off audio electronics'],
            ['name' => 'Flat $15 Off', 'type' => 2, 'value' => 15, 'is_active' => true, 'remarks' => 'Flat $15 discount per item'],
        ];
        foreach ($defaultDiscounts as $d) {
            DB::table('discounts')->updateOrInsert(
                ['name' => $d['name']],
                ['type' => $d['type'], 'value' => $d['value'], 'is_active' => $d['is_active'], 'remarks' => $d['remarks'], 'created_at' => $now, 'updated_at' => $now]
            );
        }

        $defaultSeo = [
            [
                'page_key' => 'home',
                'page_label' => 'Home Page',
                'meta_title' => 'EasyCommerce — Everyday Essentials, Curated to Last',
                'meta_keywords' => 'easycommerce, online store, apparel, footwear, electronics, accessories',
                'meta_description' => 'Shop curated apparel, footwear, electronics, and accessories with dynamic discounts, live variant stock, reviews, and wishlists.',
                'og_title' => 'EasyCommerce — Everyday Essentials, Curated to Last',
                'og_description' => 'Browse quality apparel, footwear, electronics, and everyday essentials at EasyCommerce.',
                'og_image' => null,
                'content_html' => null,
            ],
            [
                'page_key' => 'about',
                'page_label' => 'About Us Page',
                'meta_title' => 'About Us — EasyCommerce',
                'meta_keywords' => 'about easycommerce, brand story, quality essentials, online retail',
                'meta_description' => 'Learn about EasyCommerce, our commitment to lasting quality, fair pricing, and responsive customer support.',
                'og_title' => 'About EasyCommerce — Our Story & Values',
                'og_description' => 'Discover the story behind EasyCommerce and how we source everyday essentials built to last.',
                'og_image' => null,
                'content_html' => '<h2>Built for Everyday Utility</h2><p>EasyCommerce curates dependable apparel, footwear, electronics, and carry goods designed for daily life. Every product is stocked with transparent variant availability, clear sizing across gender groups, and honest pricing.</p><h3>What We Stand For</h3><ul><li><strong>Thoughtful Quality:</strong> Materials chosen for comfort, durability, and longevity.</li><li><strong>Transparent Pricing:</strong> Clear dynamic discounts and seasonal offers with no hidden surprises.</li><li><strong>Customer Care:</strong> Verified reviews, easy wishlists, and straightforward 30-day returns.</li></ul>',
            ],
            [
                'page_key' => 'shop',
                'page_label' => 'Shop Catalog Page',
                'meta_title' => 'Shop Catalog — EasyCommerce',
                'meta_keywords' => 'shop catalog, buy apparel, sneakers, audio, backpacks',
                'meta_description' => 'Filter and explore the full EasyCommerce catalog by category, gender group, color, size, and price.',
                'og_title' => 'Shop Catalog — EasyCommerce',
                'og_description' => 'Explore curated apparel, footwear, electronics, and accessories with live inventory filtering.',
                'og_image' => null,
                'content_html' => null,
            ],
        ];
        foreach ($defaultSeo as $s) {
            DB::table('seo_settings')->updateOrInsert(
                ['page_key' => $s['page_key']],
                [...$s, 'created_at' => $now, 'updated_at' => $now]
            );
        }
    }

    public function down(): void
    {
        Schema::table('order_products', function (Blueprint $table) {
            $table->dropColumn(['is_approved', 'admin_reply']);
        });

        Schema::table('products', function (Blueprint $table) {
            $table->dropConstrainedForeignId('unit_id');
            $table->dropConstrainedForeignId('discount_id');
            $table->dropColumn([
                'meta_title',
                'meta_keywords',
                'meta_description',
                'og_title',
                'og_description',
                'og_image',
            ]);
            $table->string('short_desp')->change();
        });

        Schema::dropIfExists('wishlists');
        Schema::dropIfExists('seo_settings');
        Schema::dropIfExists('discounts');
        Schema::dropIfExists('units');
    }
};
