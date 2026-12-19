<?php

namespace App\Console\Commands;

use App\Models\BookingInspoMedia;
use App\Models\DepositProof;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Storage;
use Throwable;

class PruneOrphanPrivateMediaCommand extends Command
{
    protected $signature = 'media:prune-orphans {--hours=24 : Minimum age in hours before an unreferenced private file is deleted}';

    protected $description = 'Delete abandoned private upload objects not referenced by any deposit proof or inspo media row.';

    public function handle(): int
    {
        $diskName = (string) config('booking.private_disk', config('filesystems.default', 'local'));
        $disk = Storage::disk($diskName);
        $cutoffTimestamp = now('UTC')->subHours(max(1, (int) $this->option('hours')))->getTimestamp();

        $referencedKeys = collect()
            ->merge(DepositProof::query()->pluck('object_key'))
            ->merge(BookingInspoMedia::query()->pluck('object_key'))
            ->flip();

        $deleted = 0;

        foreach (['private/staging', 'private/deposits', 'private/inspo'] as $prefix) {
            foreach ($disk->allFiles($prefix) as $path) {
                if ($referencedKeys->has($path)) {
                    continue;
                }

                try {
                    if ($disk->lastModified($path) > $cutoffTimestamp) {
                        continue;
                    }

                    if ($disk->delete($path)) {
                        $deleted++;
                    }
                } catch (Throwable) {
                    continue;
                }
            }
        }

        $this->info("Pruned {$deleted} orphan private media object(s).");

        return self::SUCCESS;
    }
}
