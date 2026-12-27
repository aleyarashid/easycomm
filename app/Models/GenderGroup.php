<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class GenderGroup extends Model
{
    use SoftDeletes;

    protected $fillable = ['group_name', 'remarks'];

    public function sizes(): HasMany
    {
        return $this->hasMany(Size::class, 'gender_group_id');
    }

    public function products(): HasMany
    {
        return $this->hasMany(Product::class, 'gender_group_id');
    }
}
