<?php

namespace App\Filament\Support;

use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\Tabs;

class Fields
{
    public static function image(string $name, string $label): FileUpload
    {
        return FileUpload::make($name)->label($label)
            ->disk('public')->directory('media')->visibility('public')
            ->image()->imageEditor()
            ->imageResizeMode('contain')->imageResizeTargetWidth('1400')->imageResizeTargetHeight('1400')
            ->maxSize(15360)
            ->helperText('الصورة بتنضغط تلقائياً قبل الرفع');
    }

    public static function video(string $name, string $label): FileUpload
    {
        return FileUpload::make($name)->label($label)
            ->disk('public')->directory('media')->visibility('public')
            ->acceptedFileTypes(['video/mp4', 'video/webm', 'video/quicktime'])
            ->maxSize(256000)
            ->helperText('MP4 حتى 250MB. الأفضل فيديو مضغوط (أقل من 30MB) عشان يفتح بسرعة عند الناس');
    }

    /** تبويبات عربي / English / Türkçe */
    public static function langTabs(callable $fields): Tabs
    {
        return Tabs::make('النصوص')->columnSpanFull()->tabs([
            Tabs\Tab::make('العربية')->schema($fields('ar', true)),
            Tabs\Tab::make('English')->schema($fields('en', false)),
            Tabs\Tab::make('Türkçe')->schema($fields('tr', false)),
        ]);
    }
}
