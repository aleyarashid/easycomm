<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Discount extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'name',
        'type',
        'value',
        'start_date',
        'end_date',
        'is_active',
        'remarks',
    ];

    protected $casts = [
        'type' => 'integer',
        'value' => 'integer',
        'is_active' => 'boolean',
    ];

    public function products(): HasMany
    {
        return $this->hasMany(Product::class, 'discount_id');
    }

    public function computeDiscountedPrice(int $price): array
    {
        $today = now()->toDateString();
        $inWindow = (!$this->start_date || $today >= $this->start_date)
            && (!$this->end_date || $today <= $this->end_date);

        if (!$this->is_active || !$inWindow || $price <= 0) {
            return ['discount_percent' => 0, 'after_discount' => $price];
        }

        if ((int) $this->type === 1) {
            $pct = max(0, min(100, (int) $this->value));
            $after = max(0, (int) round($price - ($price * $pct / 100)));
            return ['discount_percent' => $pct, 'after_discount' => $after];
        }

        $flat = max(0, min($price, (int) $this->value));
        $after = max(0, $price - $flat);
        $pct = $price > 0 ? (int) round(($flat / $price) * 100) : 0;
        return ['discount_percent' => $pct, 'after_discount' => $after];
    }
}
