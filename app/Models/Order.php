<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Order extends Model
{
    protected $fillable = [
        'order_code', 'user_id', 'sub_total', 'discount', 'charge',
        'total', 'payment_method', 'order_status',
    ];

    public function user(): BelongsTo { return $this->belongsTo(User::class); }
    public function billing(): HasOne { return $this->hasOne(Billing::class); }
    public function items(): HasMany { return $this->hasMany(OrderProduct::class); }
}
