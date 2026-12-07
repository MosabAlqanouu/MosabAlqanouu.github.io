<?php

namespace App\Support;

class Media
{
    /** رابط عام لملف مرفوع على قرص public */
    public static function url(?string $path): string
    {
        if (blank($path)) {
            return '';
        }
        if (preg_match('~^https?://~i', $path)) {
            return $path;
        }

        return '/storage/' . ltrim($path, '/');
    }
}
