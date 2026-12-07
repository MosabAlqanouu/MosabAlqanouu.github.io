<?php

namespace App\Filament\Resources;

use App\Filament\Resources\PosterResource\Pages;
use App\Filament\Support\Fields;
use App\Models\Poster;
use Filament\Forms;
use Filament\Forms\Form;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Table;

class PosterResource extends Resource
{
    protected static ?string $model = Poster::class;
    protected static ?string $navigationIcon = 'heroicon-o-photo';
    protected static ?string $modelLabel = 'بوستر';
    protected static ?string $pluralModelLabel = 'البوسترات';
    protected static ?string $navigationLabel = 'البوسترات';
    protected static ?int $navigationSort = 4;

    public static function form(Form $form): Form
    {
        return $form->schema([
            Forms\Components\Section::make()->schema([
                Fields::image('image', 'البوستر')->required(),
                Forms\Components\Toggle::make('active')->label('ظاهر على الموقع')->default(true),
            ]),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table->reorderable('sort')->defaultSort('sort')
            ->contentGrid(['md' => 3, 'xl' => 4])
            ->columns([
                Tables\Columns\Layout\Stack::make([
                    Tables\Columns\ImageColumn::make('image')->label('')->disk('public')->height(220)->extraImgAttributes(['style' => 'object-fit:cover;width:100%']),
                    Tables\Columns\ToggleColumn::make('active')->label('ظاهر'),
                ]),
            ])
            ->actions([Tables\Actions\EditAction::make(), Tables\Actions\DeleteAction::make()]);
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListPosters::route('/'),
            'create' => Pages\CreatePoster::route('/create'),
            'edit' => Pages\EditPoster::route('/{record}/edit'),
        ];
    }
}
