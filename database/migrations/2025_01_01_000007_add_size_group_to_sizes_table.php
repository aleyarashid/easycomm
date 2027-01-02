<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('sizes', function (Blueprint $table) {
            if (! Schema::hasColumn('sizes', 'size_group')) {
                $table->string('size_group', 60)->default('Unisex')->after('id');
            }
            if (Schema::hasIndex('sizes', 'sizes_size_name_unique')) {
                $table->dropUnique(['size_name']);
            }
            if (! Schema::hasIndex('sizes', 'sizes_size_group_size_name_unique')) {
                $table->unique(['size_group', 'size_name']);
            }
        });
    }

    public function down(): void
    {
        Schema::table('sizes', function (Blueprint $table) {
            if (Schema::hasIndex('sizes', 'sizes_size_group_size_name_unique')) {
                $table->dropUnique(['size_group', 'size_name']);
            }
            if (! Schema::hasIndex('sizes', 'sizes_size_name_unique')) {
                $table->unique('size_name');
            }
            if (Schema::hasColumn('sizes', 'size_group')) {
                $table->dropColumn('size_group');
            }
        });
    }
};
