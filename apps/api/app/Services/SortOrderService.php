<?php

namespace App\Services;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;

class SortOrderService
{
    /**
     * Swap an item with its adjacent sibling inside a locked transaction,
     * updating only rows whose sort_order actually changes.
     *
     * @param  class-string<Model>  $modelClass
     */
    public function move(
        string $modelClass,
        string $itemId,
        string $direction,
        string $tieBreakerColumn = 'created_at',
        string $tieBreakerDirection = 'asc',
    ): void {
        DB::transaction(function () use (
            $modelClass,
            $itemId,
            $direction,
            $tieBreakerColumn,
            $tieBreakerDirection,
        ): void {
            $lockedRows = $modelClass::query()
                ->orderBy('id')
                ->lockForUpdate()
                ->get(['id', 'sort_order', $tieBreakerColumn]);

            $ordered = $lockedRows
                ->sort(function (Model $a, Model $b) use ($tieBreakerColumn, $tieBreakerDirection): int {
                    $sortComparison = ((int) $a->getAttribute('sort_order')) <=> ((int) $b->getAttribute('sort_order'));
                    if ($sortComparison !== 0) {
                        return $sortComparison;
                    }

                    $aTie = (string) $a->getAttribute($tieBreakerColumn);
                    $bTie = (string) $b->getAttribute($tieBreakerColumn);

                    return $tieBreakerDirection === 'desc'
                        ? ($bTie <=> $aTie)
                        : ($aTie <=> $bTie);
                })
                ->values();

            $currentIndex = $ordered->search(
                fn (Model $entry): bool => (string) $entry->getKey() === $itemId,
            );

            if ($currentIndex === false) {
                return;
            }

            $targetIndex = $direction === 'up' ? $currentIndex - 1 : $currentIndex + 1;

            if ($targetIndex < 0 || $targetIndex >= $ordered->count()) {
                return;
            }

            $reordered = $ordered->all();
            [$reordered[$currentIndex], $reordered[$targetIndex]] = [
                $reordered[$targetIndex],
                $reordered[$currentIndex],
            ];

            foreach ($reordered as $index => $entry) {
                if ((int) $entry->getAttribute('sort_order') !== $index) {
                    $modelClass::query()
                        ->whereKey($entry->getKey())
                        ->update(['sort_order' => $index]);
                }
            }
        });
    }
}
