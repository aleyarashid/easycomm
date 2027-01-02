<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('colors', function (Blueprint $table) {
            if (! Schema::hasIndex('colors', 'colors_color_name_unique')) {
                $table->unique('color_name');
            }
            if (! Schema::hasColumn('colors', 'deleted_at')) {
                $table->softDeletes();
            }
        });

        Schema::table('sizes', function (Blueprint $table) {
            if (! Schema::hasColumn('sizes', 'remarks')) {
                $table->text('remarks')->nullable()->after('size_name');
            }
            if (! Schema::hasIndex('sizes', 'sizes_size_name_unique')) {
                $table->unique('size_name');
            }
            if (! Schema::hasColumn('sizes', 'deleted_at')) {
                $table->softDeletes();
            }
        });
    }

    public function down(): void
    {
        Schema::table('colors', function (Blueprint $table) {
            if (Schema::hasIndex('colors', 'colors_color_name_unique')) {
                $table->dropUnique(['color_name']);
            }
            if (Schema::hasColumn('colors', 'deleted_at')) {
                $table->dropSoftDeletes();
            }
        });

        Schema::table('sizes', function (Blueprint $table) {
            if (Schema::hasIndex('sizes', 'sizes_size_name_unique')) {
                $table->dropUnique(['size_name']);
            }
            if (Schema::hasColumn('sizes', 'deleted_at')) {
                $table->dropSoftDeletes();
            }
            if (Schema::hasColumn('sizes', 'remarks')) {
                $table->dropColumn('remarks');
            }
        });
    }
};
