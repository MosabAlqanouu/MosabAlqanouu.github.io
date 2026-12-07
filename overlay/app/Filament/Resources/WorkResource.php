<?php

namespace App\Filament\Resources;

use App\Filament\Resources\WorkResource\Pages;
use App\Filament\Support\Fields;
use App\Models\Work;
use Filament\Forms;
use Filament\Forms\Form;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Table;

class WorkResource extends Resource
{
    protected static ?string $model = Work::class;
    protected static ?string $navigationIcon = 'heroicon-o-film';
    protected static ?string $modelLabel = 'فيديو';
    protected static ?string $pluralModelLabel = 'أعمالنا (الفيديوهات)';
    protected static ?string $navigationLabel = 'أعمالنا';
    protected static ?int $navigationSort = 3;

    public const TAGS = ['shelter' => 'إيواء وشتاء', 'water' => 'مياه', 'kids' => 'حفظة القرآن', 'medical' => 'طبي', 'cash' => 'مساعدات نقدية', 'food' => 'إطعام وطرود', 'eid' => 'أضاحي ومواسم', 'other' => 'متفرقات'];

    public static function form(Form $form): Form
    {
        return $form->schema([
            Forms\Components\Section::make()->columns(2)->schema([
                Fields::video('video', 'الفيديو')->required(),
                Fields::image('poster', 'صورة الغلاف'),
                Forms\Components\TextInput::make('title.ar')->label('العنوان بالعربي')->required()->maxLength(80),
                Forms\Components\Select::make('tag')->label('التصنيف')->options(self::TAGS)->required(),
                Forms\Components\TextInput::make('title.en')->label('بالإنجليزي')->maxLength(80),
                Forms\Components\TextInput::make('title.tr')->label('بالتركي')->maxLength(80),
                Forms\Components\Toggle::make('active')->label('ظاهر على الموقع')->default(true)->inline(false),
            ]),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table->reorderable('sort')->defaultSort('sort')
            ->columns([
                Tables\Columns\ImageColumn::make('poster')->label('')->disk('public'),
                Tables\Columns\TextColumn::make('title.ar')->label('العنوان')->wrap(),
                Tables\Columns\TextColumn::make('tag')->label('التصنيف')->badge()->formatStateUsing(fn ($state) => self::TAGS[$state] ?? $state),
                Tables\Columns\ToggleColumn::make('active')->label('ظاهر'),
            ])
            ->filters([Tables\Filters\SelectFilter::make('tag')->label('التصنيف')->options(self::TAGS)])
            ->actions([Tables\Actions\EditAction::make(), Tables\Actions\DeleteAction::make()]);
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListWorks::route('/'),
            'create' => Pages\CreateWork::route('/create'),
            'edit' => Pages\EditWork::route('/{record}/edit'),
        ];
    }
}
