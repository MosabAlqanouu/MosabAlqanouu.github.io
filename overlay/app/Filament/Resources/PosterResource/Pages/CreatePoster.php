<?php

namespace App\Filament\Resources\PosterResource\Pages;

use App\Filament\Resources\PosterResource;
use Filament\Resources\Pages\CreateRecord;

class CreatePoster extends CreateRecord
{
    protected static string $resource = PosterResource::class;

    protected function getRedirectUrl(): string
    {
        return $this->getResource()::getUrl('index');
    }
}
