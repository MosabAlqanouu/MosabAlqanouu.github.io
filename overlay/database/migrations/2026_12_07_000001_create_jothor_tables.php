<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('projects', function (Blueprint $t) {
            $t->id();
            $t->string('slug')->unique();
            $t->string('cat')->default('permanent');
            $t->decimal('price', 10, 2)->nullable();
            $t->json('prices')->nullable();
            $t->string('image')->nullable();
            $t->string('video')->nullable();
            $t->json('title');
            $t->json('description')->nullable();
            $t->json('unit')->nullable();
            $t->unsignedInteger('sort')->default(0);
            $t->boolean('active')->default(true);
            $t->timestamps();
        });

        Schema::create('wells', function (Blueprint $t) {
            $t->id();
            $t->json('name');
            $t->string('status')->default('done');
            $t->string('video')->nullable();
            $t->unsignedInteger('sort')->default(0);
            $t->boolean('active')->default(true);
            $t->timestamps();
        });

        Schema::create('works', function (Blueprint $t) {
            $t->id();
            $t->json('title');
            $t->string('tag')->nullable();
            $t->string('video');
            $t->string('poster')->nullable();
            $t->unsignedInteger('sort')->default(0);
            $t->boolean('active')->default(true);
            $t->timestamps();
        });

        Schema::create('posters', function (Blueprint $t) {
            $t->id();
            $t->string('image');
            $t->unsignedInteger('sort')->default(0);
            $t->boolean('active')->default(true);
            $t->timestamps();
        });

        Schema::create('settings', function (Blueprint $t) {
            $t->id();
            $t->string('key')->unique();
            $t->json('value')->nullable();
            $t->timestamps();
        });
    }

    public function down(): void
    {
        foreach (['settings', 'posters', 'works', 'wells', 'projects'] as $t) {
            Schema::dropIfExists($t);
        }
    }
};
