<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Product extends Model
{
    protected $fillable = [
        'category_id',
        'subcategory_id',
        'gender_group_id',
        'unit_id',
        'discount_id',
        'product_name',
        'price',
        'discount',
        'after_discount',
        'brand',
        'short_desp',
        'long_desp',
        'additional_info',
        'preview',
        'slug',
        'sku',
        'meta_title',
        'meta_keywords',
        'meta_description',
        'og_title',
        'og_description',
        'og_image',
    ];

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class)->withTrashed();
    }

    public function subcategory(): BelongsTo
    {
        return $this->belongsTo(Subcategory::class)->withTrashed();
    }

    public function genderGroup(): BelongsTo
    {
        return $this->belongsTo(GenderGroup::class, 'gender_group_id')->withTrashed();
    }

    public function unit(): BelongsTo
    {
        return $this->belongsTo(Unit::class, 'unit_id')->withTrashed();
    }

    public function discountRule(): BelongsTo
    {
        return $this->belongsTo(Discount::class, 'discount_id')->withTrashed();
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

    public function wishlists(): HasMany
    {
        return $this->hasMany(Wishlist::class);
    }
}
