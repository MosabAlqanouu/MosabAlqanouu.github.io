<?php

namespace App\Filament\Resources;

use App\Filament\Resources\ProjectResource\Pages;
use App\Filament\Support\Fields;
use App\Models\Project;
use Filament\Forms;
use Filament\Forms\Form;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Table;

class ProjectResource extends Resource
{
    protected static ?string $model = Project::class;
    protected static ?string $navigationIcon = 'heroicon-o-heart';
    protected static ?string $modelLabel = 'مشروع';
    protected static ?string $pluralModelLabel = 'المشاريع';
    protected static ?string $navigationLabel = 'المشاريع';
    protected static ?int $navigationSort = 1;

    public const CATS = ['urgent' => 'حملة عاجلة', 'permanent' => 'مشروع دائم', 'seasonal' => 'موسمي'];

    public static function form(Form $form): Form
    {
        return $form->schema([
            Forms\Components\Section::make('الأساسيات')->columns(2)->schema([
                Forms\Components\Select::make('cat')->label('النوع')->options(self::CATS)->required()->default('permanent'),
                Forms\Components\TextInput::make('price')->label('سعر السهم بالدولار')->numeric()->minValue(0)
                    ->helperText('اتركه فاضي إذا المتبرع بيكتب المبلغ بنفسه'),
                Forms\Components\TextInput::make('prices.JO')->label('السعر بالأردن (دينار)')->numeric()->minValue(0),
                Forms\Components\TextInput::make('prices.OM')->label('السعر بعُمان (ريال)')->numeric()->minValue(0),
                Forms\Components\TextInput::make('prices.IL')->label('السعر بالداخل والضفة (شيكل)')->numeric()->minValue(0),
                Forms\Components\Toggle::make('active')->label('ظاهر على الموقع')->default(true)->inline(false),
            ]),
            Forms\Components\Section::make('الصورة والفيديو')->columns(2)->schema([
                Fields::image('image', 'صورة المشروع')->required(),
                Fields::video('video', 'فيديو (اختياري)'),
            ]),
            Fields::langTabs(fn (string $l, bool $ar) => [
                Forms\Components\TextInput::make("title.$l")->label('العنوان')->maxLength(80)->required($ar),
                Forms\Components\Textarea::make("description.$l")->label('الوصف')->rows(3)->maxLength(220)->required($ar)
                    ->helperText('الأفضل أقل من 160 حرف'),
                Forms\Components\TextInput::make("unit.$l")->label('وحدة السهم (سهم، شادر...)')->maxLength(30),
            ]),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->reorderable('sort')
            ->defaultSort('sort')
            ->columns([
                Tables\Columns\ImageColumn::make('image')->label('')->disk('public')->square(),
                Tables\Columns\TextColumn::make('title.ar')->label('العنوان')->searchable()->wrap(),
                Tables\Columns\TextColumn::make('cat')->label('النوع')->badge()
                    ->formatStateUsing(fn ($state) => self::CATS[$state] ?? $state)
                    ->color(fn ($state) => $state === 'urgent' ? 'danger' : ($state === 'seasonal' ? 'warning' : 'success')),
                Tables\Columns\TextColumn::make('price')->label('السعر')->money('USD')->placeholder('مبلغ مفتوح'),
                Tables\Columns\ToggleColumn::make('active')->label('ظاهر'),
            ])
            ->actions([Tables\Actions\EditAction::make(), Tables\Actions\DeleteAction::make()]);
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListProjects::route('/'),
            'create' => Pages\CreateProject::route('/create'),
            'edit' => Pages\EditProject::route('/{record}/edit'),
        ];
    }
}
