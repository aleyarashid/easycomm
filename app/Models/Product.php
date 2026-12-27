<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Product extends Model
{
    protected $fillable = [
        'category_id', 'subcategory_id', 'gender_group_id', 'product_name', 'price', 'discount',
        'after_discount', 'brand', 'short_desp', 'long_desp', 'additional_info',
        'preview', 'slug', 'sku',
    ];

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class)->withTrashed();
    }

    public function subcategory(): BelongsTo
    {
        return $this->belongsTo(Subcategory::class);
    }

    public function genderGroup(): BelongsTo
    {
        return $this->belongsTo(GenderGroup::class, 'gender_group_id')->withTrashed();
    }

    public function thumbnails(): HasMany
    {
        return $this->hasMany(Thumbnail::class);
    }

    public function inventories(): HasMany
    {
        return $this->hasMany(Inventory::class);
    }

    public function orderProducts(): HasMany
    {
        return $this->hasMany(OrderProduct::class);
    }
}
