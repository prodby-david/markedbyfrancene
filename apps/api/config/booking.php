<?php

return [
    'timezone' => 'Asia/Manila',
    'slot_step_minutes' => 30,
    'checkout_hold_minutes' => 15,
    'reupload_hold_hours' => 24,
    'min_notice_hours' => 24,
    'max_horizon_days' => 180,
    'client_cutoff_hours' => 48,
    'travel_buffer_before_minutes' => 0,
    'travel_buffer_after_minutes' => 60,
    'max_inspo_per_booking' => 5,
    'presign_ttl_minutes' => 10,
    'max_upload_bytes' => 5 * 1024 * 1024,
    'private_disk' => env('BOOKING_PRIVATE_DISK', env('FILESYSTEM_DISK', 'local')),
    'deposit_payment' => [
        'gcash_account_name' => env('BOOKING_GCASH_ACCOUNT_NAME'),
        'gcash_account_number' => env('BOOKING_GCASH_ACCOUNT_NUMBER'),
        'bank_name' => env('BOOKING_BANK_NAME'),
        'bank_account_name' => env('BOOKING_BANK_ACCOUNT_NAME'),
        'bank_account_number' => env('BOOKING_BANK_ACCOUNT_NUMBER'),
        'qr_image_url' => env('BOOKING_PAYMENT_QR_URL'),
    ],
];
