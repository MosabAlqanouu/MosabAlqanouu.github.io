<?php

namespace App\Http\Controllers;

use App\Models\Poster;
use App\Models\Project;
use App\Models\Setting;
use App\Models\Well;
use App\Models\Work;
use App\Support\Media;

class SiteController extends Controller
{
    public function home()
    {
        return view('home');
    }

    /** بيانات الموقع كسكربت: window.JOTHOR_LIVE */
    public function data()
    {
        $langs = ['ar', 'en', 'tr'];
        $pick = fn ($arr, $l) => trim((string) (($arr ?? [])[$l] ?? ''));

        $projects = Project::where('active', true)->orderBy('sort')->get()->map(function (Project $p) use ($langs, $pick) {
            $row = [
                'id' => $p->slug,
                'cat' => $p->cat,
                'price' => $p->price,
                'prices' => array_filter($p->prices ?? [], fn ($v) => $v !== null && $v !== ''),
                'img' => Media::url($p->image),
                'video' => Media::url($p->video),
            ];
            foreach ($langs as $l) {
                $row[$l] = ['t' => $pick($p->title, $l), 'd' => $pick($p->description, $l), 'u' => $pick($p->unit, $l)];
            }
            if (! $row['prices']) {
                unset($row['prices']);
            }

            return $row;
        })->values();

        $wells = Well::where('active', true)->orderBy('sort')->get()->map(fn (Well $w) => [
            'id' => 'w' . $w->id,
            'status' => $w->status,
            'ar' => $pick($w->name, 'ar'),
            'en' => $pick($w->name, 'en'),
            'tr' => $pick($w->name, 'tr'),
            'video' => Media::url($w->video),
        ])->values();

        $works = Work::where('active', true)->orderBy('sort')->get()->map(fn (Work $w) => [
            'v' => 'work' . $w->id,
            'src' => Media::url($w->video),
            'poster' => Media::url($w->poster),
            'tag' => $w->tag,
            'ar' => $pick($w->title, 'ar'),
            'en' => $pick($w->title, 'en'),
            'tr' => $pick($w->title, 'tr'),
        ])->values();

        $posters = Poster::where('active', true)->orderBy('sort')->pluck('image')->map(fn ($p) => Media::url($p))->values();

        $s = Setting::main();
        $settings = [
            'whatsapp' => preg_replace('/\D/', '', (string) $s['whatsapp']),
            'whatsapp2' => preg_replace('/\D/', '', (string) $s['whatsapp2']),
            'email' => $s['email'],
            'facebook' => $s['facebook'],
            'instagram' => $s['instagram'],
            'x' => $s['x'],
            'goldPricePerGram' => (float) $s['goldPricePerGram'],
            'silverPricePerGram' => (float) $s['silverPricePerGram'],
            'ticker' => $s['ticker'],
            'heroVideo' => Media::url($s['heroVideo']),
            'heroPoster' => Media::url($s['heroPoster']),
            'campaignVideo' => Media::url($s['campaignVideo']),
            'campaignPoster' => Media::url($s['campaignPoster']),
        ];

        $json = json_encode(compact('projects', 'wells', 'works', 'posters', 'settings'),
            JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT);

        return response('window.JOTHOR_LIVE=' . $json . ';', 200, [
            'Content-Type' => 'application/javascript; charset=utf-8',
            'Cache-Control' => 'public, max-age=300, stale-while-revalidate=3600',
        ]);
    }
}
