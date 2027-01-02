<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('categories', function (Blueprint $table) {
            $table->unique('category_name');
        });

        Schema::table('subcategories', function (Blueprint $table) {
            $table->unique('subcategory_name');
        });

        Schema::table('colors', function (Blueprint $table) {
            $table->unique('color_name');
        });

        Schema::table('sizes', function (Blueprint $table) {
            $table->unique('size_name');
        });

        Schema::table('countries', function (Blueprint $table) {
            $table->unique('name');
        });
    }

    public function down(): void
    {
        Schema::table('countries', function (Blueprint $table) {
            $table->dropUnique(['name']);
        });

        Schema::table('sizes', function (Blueprint $table) {
            $table->dropUnique(['size_name']);
        });

        Schema::table('colors', function (Blueprint $table) {
            $table->dropUnique(['color_name']);
        });

        Schema::table('subcategories', function (Blueprint $table) {
            $table->dropUnique(['subcategory_name']);
        });

        Schema::table('categories', function (Blueprint $table) {
            $table->dropUnique(['category_name']);
        });
    }
};
