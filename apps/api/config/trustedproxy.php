<?php

$raw = trim((string) env('TRUSTED_PROXIES', ''));

return [
    'proxies' => $raw === ''
        ? null
        : ($raw === '*' ? '*' : array_values(array_filter(array_map('trim', explode(',', $raw))))),
];
