<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class Size extends Model
{
    use SoftDeletes;

    protected $fillable = ['gender_group_id', 'size_name', 'remarks'];

    public function genderGroup(): BelongsTo
    {
        return $this->belongsTo(GenderGroup::class, 'gender_group_id')->withTrashed();
    }
}
