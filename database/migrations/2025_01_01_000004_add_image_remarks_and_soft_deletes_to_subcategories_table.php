<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('subcategories', function (Blueprint $table) {
            $table->string('subcategory_image')->nullable()->after('subcategory_name');
            $table->text('remarks')->nullable()->after('subcategory_image');
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::table('subcategories', function (Blueprint $table) {
            $table->dropSoftDeletes();
            $table->dropColumn(['subcategory_image', 'remarks']);
        });
    }
};
