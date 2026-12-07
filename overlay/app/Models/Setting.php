<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Setting extends Model
{
    protected $guarded = ['id'];

    protected $casts = ['value' => 'array'];

    public const DEFAULTS = [
        'whatsapp' => '970597127081',
        'whatsapp2' => '970566135123',
        'email' => 'jthorata2025@gmail.com',
        'facebook' => 'https://www.facebook.com/profile.php?id=61574115375969',
        'instagram' => 'https://www.instagram.com/jthorata',
        'x' => '',
        'goldPricePerGram' => 130,
        'silverPricePerGram' => 1.6,
        'heroVideo' => null,
        'heroPoster' => null,
        'campaignVideo' => null,
        'campaignPoster' => null,
        'ticker' => ['ar' => [], 'en' => [], 'tr' => []],
    ];

    public static function main(): array
    {
        $row = static::where('key', 'main')->first();

        return array_replace(self::DEFAULTS, $row?->value ?? []);
    }

    public static function putMain(array $data): void
    {
        static::updateOrCreate(['key' => 'main'], ['value' => array_replace(static::main(), $data)]);
    }
}
