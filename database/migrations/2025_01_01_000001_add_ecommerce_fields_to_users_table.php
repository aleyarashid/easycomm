<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('role')->default('customer')->after('password');
            $table->boolean('is_admin')->default(false)->after('role');
            $table->string('country')->nullable()->after('is_admin');
            $table->string('phone')->nullable()->after('country');
            $table->string('address')->nullable()->after('phone');
            $table->string('photo')->nullable()->after('address');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['role', 'is_admin', 'country', 'phone', 'address', 'photo']);
        });
    }
};
