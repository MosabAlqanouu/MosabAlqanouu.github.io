<?php

namespace App\Console\Commands;

use App\Models\Poster;
use App\Models\Project;
use App\Models\Setting;
use App\Models\Well;
use App\Models\Work;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class ImportFirebase extends Command
{
    protected $signature = 'jothor:import-firebase {--fresh : امسح البيانات الحالية قبل الاستيراد}';

    protected $description = 'استيراد بيانات الموقع القديمة من Firestore إلى قاعدة بيانات Laravel';

    private string $base;

    public function handle(): int
    {
        if (Project::exists() && ! $this->option('fresh')) {
            $this->warn('في بيانات موجودة. استخدم --fresh لإعادة الاستيراد.');

            return self::SUCCESS;
        }
        if ($this->option('fresh')) {
            Project::query()->delete(); Well::query()->delete(); Work::query()->delete(); Poster::query()->delete();
        }

        $this->base = 'https://firestore.googleapis.com/v1/projects/' . config('jothor.firebase_project') . '/databases/(default)/documents/';

        $order = fn ($a, $b) => ($a['order'] ?? 999) <=> ($b['order'] ?? 999);

        $projects = $this->collection('projects');
        usort($projects, $order);
        foreach ($projects as $i => $p) {
            $l = fn ($k) => ['ar' => $p['ar'][$k] ?? '', 'en' => $p['en'][$k] ?? '', 'tr' => $p['tr'][$k] ?? ''];
            Project::create([
                'slug' => Str::slug($p['id'] ?? $p['_id']) ?: 'p' . Str::lower(Str::random(7)),
                'cat' => $p['cat'] ?? 'permanent',
                'price' => is_numeric($p['price'] ?? null) ? $p['price'] : null,
                'prices' => array_filter($p['prices'] ?? [], fn ($v) => is_numeric($v)) ?: null,
                'image' => $this->media($p['img'] ?? null),
                'video' => $this->media($p['video'] ?? null),
                'title' => $l('t'), 'description' => $l('d'), 'unit' => $l('u'),
                'sort' => $i + 1,
                'active' => ($p['active'] ?? true) !== false,
            ]);
        }

        $wells = $this->collection('wells');
        usort($wells, $order);
        foreach ($wells as $i => $w) {
            Well::create([
                'name' => ['ar' => $w['ar'] ?? '', 'en' => $w['en'] ?? '', 'tr' => $w['tr'] ?? ''],
                'status' => $w['status'] ?? 'done',
                'video' => $this->media($w['video'] ?? null),
                'sort' => $i + 1,
                'active' => ($w['active'] ?? true) !== false,
            ]);
        }

        $works = $this->collection('works');
        usort($works, $order);
        foreach ($works as $i => $w) {
            $video = $this->media($w['src'] ?? (isset($w['v']) ? "assets/video/{$w['v']}.mp4" : null));
            if (! $video) {
                continue;
            }
            Work::create([
                'title' => ['ar' => $w['ar'] ?? '', 'en' => $w['en'] ?? '', 'tr' => $w['tr'] ?? ''],
                'tag' => $w['tag'] ?? null,
                'video' => $video,
                'poster' => $this->media($w['poster'] ?? (isset($w['v']) ? "assets/poster/{$w['v']}.jpg" : null)),
                'sort' => $i + 1,
                'active' => ($w['active'] ?? true) !== false,
            ]);
        }

        $posters = $this->collection('posters');
        usort($posters, $order);
        foreach ($posters as $i => $p) {
            $img = $this->media($p['src'] ?? null);
            if ($img) {
                Poster::create(['image' => $img, 'sort' => $i + 1, 'active' => ($p['active'] ?? true) !== false]);
            }
        }

        $s = $this->document('settings/main');
        if ($s) {
            $keep = array_intersect_key($s, Setting::DEFAULTS);
            if (isset($keep['ticker']) && is_array($keep['ticker'])) {
                $keep['ticker'] = array_map(fn ($a) => array_values((array) $a), $keep['ticker'] + ['ar' => [], 'en' => [], 'tr' => []]);
            }
            Setting::putMain($keep);
        }

        $this->info(sprintf('تم: %d مشروع، %d بئر، %d فيديو، %d بوستر.', Project::count(), Well::count(), Work::count(), Poster::count()));

        return self::SUCCESS;
    }

    private function collection(string $name): array
    {
        $r = Http::timeout(60)->get($this->base . $name, ['pageSize' => 300, 'key' => config('jothor.firebase_key')]);
        if (! $r->ok()) {
            $this->error("فشل تحميل $name: " . $r->status());

            return [];
        }

        return array_map(function ($d) {
            $o = ['_id' => basename($d['name'])];
            foreach ($d['fields'] ?? [] as $k => $v) {
                $o[$k] = $this->value($v);
            }

            return $o;
        }, $r->json('documents') ?? []);
    }

    private function document(string $path): ?array
    {
        $r = Http::timeout(60)->get($this->base . $path, ['key' => config('jothor.firebase_key')]);
        if (! $r->ok()) {
            return null;
        }
        $o = [];
        foreach ($r->json('fields') ?? [] as $k => $v) {
            $o[$k] = $this->value($v);
        }

        return $o;
    }

    private function value(array $v): mixed
    {
        return match (true) {
            array_key_exists('stringValue', $v) => $v['stringValue'],
            array_key_exists('integerValue', $v) => (int) $v['integerValue'],
            array_key_exists('doubleValue', $v) => (float) $v['doubleValue'],
            array_key_exists('booleanValue', $v) => (bool) $v['booleanValue'],
            array_key_exists('mapValue', $v) => array_map(fn ($x) => $this->value($x), $v['mapValue']['fields'] ?? []),
            array_key_exists('arrayValue', $v) => array_map(fn ($x) => $this->value($x), $v['arrayValue']['values'] ?? []),
            default => null,
        };
    }

    /** ينقل الملف لقرص public ويرجّع مساره هناك */
    private function media(?string $src): ?string
    {
        $src = trim((string) $src);
        if ($src === '') {
            return null;
        }
        $disk = Storage::disk('public');

        if (preg_match('~^data:image/(png|jpe?g|webp|gif);base64,(.+)$~is', $src, $m)) {
            $path = 'media/' . Str::uuid() . '.' . ($m[1] === 'jpeg' ? 'jpg' : strtolower($m[1]));
            $disk->put($path, base64_decode($m[2]));

            return $path;
        }

        if (preg_match('~^https?://~i', $src)) {
            return $src;
        }

        $local = public_path(ltrim($src, '/'));
        if (! is_file($local)) {
            $this->warn("ملف مش موجود: $src");

            return null;
        }
        $path = 'media/' . str_replace('/', '-', preg_replace('~^assets/~', '', ltrim($src, '/')));
        if (! $disk->exists($path)) {
            $disk->put($path, file_get_contents($local));
        }

        return $path;
    }
}
