<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Poster extends Model
{
    protected $guarded = ['id'];

    protected $casts = [
        'name' => 'array',
        'title' => 'array',
        'active' => 'boolean',
    ];

    protected static function booted(): void
    {
        static::creating(function (Poster $m) {
            if (! $m->sort) {
                $m->sort = (int) static::max('sort') + 1;
            }
        });
    }
}
