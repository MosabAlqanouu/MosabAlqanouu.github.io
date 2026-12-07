<?php

namespace App\Filament\Resources;

use App\Filament\Resources\WellResource\Pages;
use App\Filament\Support\Fields;
use App\Models\Well;
use Filament\Forms;
use Filament\Forms\Form;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Table;

class WellResource extends Resource
{
    protected static ?string $model = Well::class;
    protected static ?string $navigationIcon = 'heroicon-o-beaker';
    protected static ?string $modelLabel = 'بئر';
    protected static ?string $pluralModelLabel = 'الآبار';
    protected static ?string $navigationLabel = 'الآبار';
    protected static ?int $navigationSort = 2;

    public const STATUS = ['done' => 'منجز', 'funding' => 'نجمع له الآن', 'progress' => 'قيد التنفيذ'];

    public static function form(Form $form): Form
    {
        return $form->schema([
            Forms\Components\Section::make()->columns(2)->schema([
                Forms\Components\TextInput::make('name.ar')->label('اسم البئر بالعربي')->required()->maxLength(60),
                Forms\Components\Select::make('status')->label('الحالة')->options(self::STATUS)->required()->default('done'),
                Forms\Components\TextInput::make('name.en')->label('بالإنجليزي')->maxLength(60),
                Forms\Components\TextInput::make('name.tr')->label('بالتركي')->maxLength(60),
                Fields::video('video', 'فيديو (اختياري)'),
                Forms\Components\Toggle::make('active')->label('ظاهر على الموقع')->default(true)->inline(false),
            ]),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table->reorderable('sort')->defaultSort('sort')
            ->columns([
                Tables\Columns\TextColumn::make('name.ar')->label('البئر'),
                Tables\Columns\TextColumn::make('status')->label('الحالة')->badge()
                    ->formatStateUsing(fn ($state) => self::STATUS[$state] ?? $state)
                    ->color(fn ($state) => $state === 'done' ? 'success' : 'warning'),
                Tables\Columns\ToggleColumn::make('active')->label('ظاهر'),
            ])
            ->actions([Tables\Actions\EditAction::make(), Tables\Actions\DeleteAction::make()]);
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListWells::route('/'),
            'create' => Pages\CreateWell::route('/create'),
            'edit' => Pages\EditWell::route('/{record}/edit'),
        ];
    }
}
