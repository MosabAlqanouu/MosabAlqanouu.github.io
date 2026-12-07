<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Work extends Model
{
    protected $guarded = ['id'];

    protected $casts = [
        'name' => 'array',
        'title' => 'array',
        'active' => 'boolean',
    ];

    protected static function booted(): void
    {
        static::creating(function (Work $m) {
            if (! $m->sort) {
                $m->sort = (int) static::max('sort') + 1;
            }
        });
    }
}
