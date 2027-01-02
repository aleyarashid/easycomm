<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Unit extends Model
{
    use SoftDeletes;

    protected $fillable = ['unit_name', 'short_code', 'remarks'];

    public function products(): HasMany
    {
        return $this->hasMany(Product::class, 'unit_id');
    }
}
