<?php

namespace App\Filament\Resources\WellResource\Pages;

use App\Filament\Resources\WellResource;
use Filament\Resources\Pages\CreateRecord;

class CreateWell extends CreateRecord
{
    protected static string $resource = WellResource::class;

    protected function getRedirectUrl(): string
    {
        return $this->getResource()::getUrl('index');
    }
}
