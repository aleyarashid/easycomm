<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('gender_groups')) {
            Schema::create('gender_groups', function (Blueprint $table) {
                $table->id();
                $table->string('group_name', 60)->unique();
                $table->text('remarks')->nullable();
                $table->timestamps();
                $table->softDeletes();
            });
        }

        $now = now();
        $defaults = [
            ['group_name' => 'Male', 'remarks' => "Men's sizing and products"],
            ['group_name' => 'Female', 'remarks' => "Women's sizing and products"],
            ['group_name' => 'Boyz', 'remarks' => "Boys' sizing and products"],
            ['group_name' => 'Girls', 'remarks' => "Girls' sizing and products"],
            ['group_name' => 'Unisex', 'remarks' => 'Universal sizing and products'],
        ];

        foreach ($defaults as $row) {
            DB::table('gender_groups')->updateOrInsert(
                ['group_name' => $row['group_name']],
                ['remarks' => $row['remarks'], 'created_at' => $now, 'updated_at' => $now]
            );
        }

        // Preserve any custom size_group names that may already exist in sizes
        if (Schema::hasColumn('sizes', 'size_group')) {
            $existingGroups = DB::table('sizes')
                ->whereNotNull('size_group')
                ->where('size_group', '!=', '')
                ->distinct()
                ->pluck('size_group');

            foreach ($existingGroups as $groupName) {
                $exists = DB::table('gender_groups')
                    ->whereRaw('LOWER(group_name) = ?', [strtolower(trim((string) $groupName))])
                    ->exists();
                if (! $exists) {
                    DB::table('gender_groups')->insert([
                        'group_name' => trim((string) $groupName),
                        'remarks' => null,
                        'created_at' => $now,
                        'updated_at' => $now,
                    ]);
                }
            }
        }

        if (! Schema::hasColumn('sizes', 'gender_group_id')) {
            Schema::table('sizes', function (Blueprint $table) {
                $table->unsignedBigInteger('gender_group_id')->nullable()->after('id');
            });
        }

        $unisexId = DB::table('gender_groups')->where('group_name', 'Unisex')->value('id');
        $groupMap = DB::table('gender_groups')
            ->get()
            ->mapWithKeys(fn ($g) => [strtolower(trim($g->group_name)) => $g->id]);

        if (Schema::hasColumn('sizes', 'size_group')) {
            DB::table('sizes')->get()->each(function ($size) use ($groupMap, $unisexId) {
                $key = strtolower(trim((string) ($size->size_group ?? '')));
                $groupId = $groupMap[$key] ?? $unisexId;
                DB::table('sizes')->where('id', $size->id)->update(['gender_group_id' => $groupId]);
            });

            Schema::table('sizes', function (Blueprint $table) {
                if (Schema::hasIndex('sizes', 'sizes_size_group_size_name_unique')) {
                    $table->dropUnique(['size_group', 'size_name']);
                }
                $table->dropColumn('size_group');
            });
        } else {
            DB::table('sizes')->whereNull('gender_group_id')->update(['gender_group_id' => $unisexId]);
            if (Schema::hasIndex('sizes', 'sizes_size_name_unique')) {
                Schema::table('sizes', function (Blueprint $table) {
                    $table->dropUnique(['size_name']);
                });
            }
        }

        Schema::table('sizes', function (Blueprint $table) {
            $table->unsignedBigInteger('gender_group_id')->nullable(false)->change();
            $hasFk = collect(Schema::getForeignKeys('sizes'))->contains('name', 'sizes_gender_group_id_foreign');
            if (! $hasFk) {
                $table->foreign('gender_group_id')->references('id')->on('gender_groups')->restrictOnDelete();
            }
            if (! Schema::hasIndex('sizes', 'sizes_gender_group_id_size_name_unique')) {
                $table->unique(['gender_group_id', 'size_name']);
            }
        });

        if (! Schema::hasColumn('products', 'gender_group_id')) {
            Schema::table('products', function (Blueprint $table) {
                $table->foreignId('gender_group_id')
                    ->nullable()
                    ->after('subcategory_id')
                    ->constrained('gender_groups')
                    ->nullOnDelete();
            });
        }
    }

    public function down(): void
    {
        Schema::table('products', function (Blueprint $table) {
            $table->dropConstrainedForeignId('gender_group_id');
        });

        Schema::table('sizes', function (Blueprint $table) {
            $table->dropUnique(['gender_group_id', 'size_name']);
            $table->string('size_group', 60)->default('Unisex')->after('id');
        });

        $groups = DB::table('gender_groups')->pluck('group_name', 'id');
        DB::table('sizes')->get()->each(function ($size) use ($groups) {
            $name = $groups[$size->gender_group_id] ?? 'Unisex';
            DB::table('sizes')->where('id', $size->id)->update(['size_group' => $name]);
        });

        Schema::table('sizes', function (Blueprint $table) {
            $table->dropForeign(['gender_group_id']);
            $table->dropColumn('gender_group_id');
            $table->unique(['size_group', 'size_name']);
        });

        Schema::dropIfExists('gender_groups');
    }
};
