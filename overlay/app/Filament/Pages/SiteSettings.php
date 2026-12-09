<?php

namespace App\Filament\Pages;

use App\Models\Setting;
use Filament\Forms;
use Filament\Forms\Concerns\InteractsWithForms;
use Filament\Forms\Contracts\HasForms;
use Filament\Forms\Form;
use Filament\Notifications\Notification;
use Filament\Pages\Page;

class SiteSettings extends Page implements HasForms
{
    use InteractsWithForms;

    protected static ?string $navigationIcon = 'heroicon-o-cog-6-tooth';
    protected static ?string $navigationLabel = 'إعدادات الموقع';
    protected static ?string $title = 'إعدادات الموقع';
    protected static ?int $navigationSort = 9;
    protected static string $view = 'filament.pages.site-settings';

    public ?array $data = [];

    public function mount(): void
    {
        $s = Setting::main();
        foreach (['ar', 'en', 'tr'] as $l) {
            $s["ticker_$l"] = implode("\n", $s['ticker'][$l] ?? []);
        }
        unset($s['ticker']);
        $this->form->fill($s);
    }

    public function form(Form $form): Form
    {
        $phone = fn (string $n, string $label) => Forms\Components\TextInput::make($n)->label($label)
            ->regex('/^\d{8,15}$/')->validationMessages(['regex' => 'أرقام فقط مع رمز الدولة، مثل 970597127081']);

        return $form->statePath('data')->schema([
            Forms\Components\Section::make('فيديوهات الصفحة الرئيسية')
                ->description('اتركها فاضية عشان يضل الفيديو الحالي. فيديو الواجهة لازم يكون قصير وخفيف (5–10 ثواني، أقل من 5MB) لأنه بيشتغل لحاله بالخلفية.')
                ->columns(2)->schema([
                    \App\Filament\Support\Fields::video('heroVideo', 'فيديو الواجهة (الهيرو)')->maxSize(20480),
                    \App\Filament\Support\Fields::image('heroPoster', 'صورة الواجهة (بتظهر على الجوال وقبل تحميل الفيديو)'),
                    \App\Filament\Support\Fields::video('campaignVideo', 'فيديو الحملة المثبّت (شكل الجوال)'),
                    \App\Filament\Support\Fields::image('campaignPoster', 'غلاف فيديو الحملة'),
                ]),
            Forms\Components\Section::make('التواصل')->columns(2)->schema([
                $phone('whatsapp', 'رقم الواتساب الأساسي (التبرعات بتروح عليه)')->required(),
                $phone('whatsapp2', 'رقم واتساب ثاني'),
                Forms\Components\TextInput::make('email')->label('الإيميل')->email(),
                Forms\Components\TextInput::make('facebook')->label('فيسبوك')->url()->startsWith(['https://']),
                Forms\Components\TextInput::make('instagram')->label('إنستغرام')->url()->startsWith(['https://']),
                Forms\Components\TextInput::make('x')->label('X (تويتر)')->url()->startsWith(['https://']),
            ]),
            Forms\Components\Section::make('حاسبة الزكاة')->columns(2)->schema([
                Forms\Components\TextInput::make('goldPricePerGram')->label('سعر غرام الذهب عيار 24 بالدولار')->numeric()->minValue(0)->required(),
                Forms\Components\TextInput::make('silverPricePerGram')->label('سعر غرام الفضة بالدولار')->numeric()->minValue(0)->required(),
            ]),
            Forms\Components\Section::make('الشريط الإخباري')->description('كل خبر بسطر')->columns(3)->schema([
                Forms\Components\Textarea::make('ticker_ar')->label('عربي')->rows(8),
                Forms\Components\Textarea::make('ticker_en')->label('English')->rows(8),
                Forms\Components\Textarea::make('ticker_tr')->label('Türkçe')->rows(8),
            ]),
        ]);
    }

    public function save(): void
    {
        $d = $this->form->getState();
        $lines = fn ($t) => array_values(array_filter(array_map('trim', preg_split('/\R/u', (string) $t))));
        $d['ticker'] = ['ar' => $lines($d['ticker_ar'] ?? ''), 'en' => $lines($d['ticker_en'] ?? ''), 'tr' => $lines($d['ticker_tr'] ?? '')];
        unset($d['ticker_ar'], $d['ticker_en'], $d['ticker_tr']);
        Setting::putMain($d);
        Notification::make()->title('تم الحفظ')->success()->send();
    }
}
