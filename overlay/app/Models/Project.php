<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class Project extends Model
{
    protected $guarded = ['id'];

    protected $casts = [
        'price' => 'float',
        'prices' => 'array',
        'title' => 'array',
        'description' => 'array',
        'unit' => 'array',
        'active' => 'boolean',
    ];

    protected static function booted(): void
    {
        static::creating(function (Project $p) {
            if (blank($p->slug)) {
                $p->slug = 'p' . Str::lower(Str::random(7));
            }
            if (! $p->sort) {
                $p->sort = (int) static::max('sort') + 1;
            }
        });
    }
}
