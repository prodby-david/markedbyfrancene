<?php

namespace App\Console\Commands;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rules\Password;

class CreateAdminUserCommand extends Command
{
    protected $signature = 'admin:create
        {--name= : Full name for the admin account}
        {--email= : Email address for the admin account}
        {--phone= : PH mobile number (+639XXXXXXXXX or 09XXXXXXXXX)}
        {--promote : Promote an existing account to admin without resetting its password}';

    protected $description = 'Create a verified admin account or promote an existing user to admin.';

    public function handle(): int
    {
        $rawEmail = $this->option('email') ?? $this->ask('Admin email address');
        $email = is_string($rawEmail) ? mb_strtolower(trim($rawEmail)) : '';

        $emailValidator = Validator::make(
            ['email' => $email],
            ['email' => ['required', 'string', 'email', 'max:255']],
        );
        if ($emailValidator->fails()) {
            $this->error((string) $emailValidator->errors()->first('email'));

            return self::FAILURE;
        }

        $existing = User::query()->where('email', $email)->first();

        if ($existing !== null) {
            if (! $this->option('promote')) {
                $this->error("A user with email {$email} already exists. Re-run with --promote to grant admin access.");

                return self::FAILURE;
            }

            $existing->role = UserRole::Admin;
            $existing->email_verified_at = $existing->email_verified_at ?? now('UTC');
            $existing->save();

            $this->info("Promoted {$email} to a verified admin account.");

            return self::SUCCESS;
        }

        $rawName = $this->option('name') ?? $this->ask('Admin full name');
        $rawPhone = $this->option('phone') ?? $this->ask('Admin PH mobile number (e.g. 09171234567)');
        $password = (string) $this->secret('Admin password');
        $passwordConfirmation = (string) $this->secret('Confirm admin password');

        $validator = Validator::make(
            [
                'name' => is_string($rawName) ? trim($rawName) : '',
                'email' => $email,
                'phone' => is_string($rawPhone) ? trim($rawPhone) : '',
                'password' => $password,
                'password_confirmation' => $passwordConfirmation,
            ],
            [
                'name' => ['required', 'string', 'min:2', 'max:120'],
                'email' => ['required', 'string', 'email', 'max:255', 'unique:users,email'],
                'phone' => ['required', 'string', 'max:30', 'regex:/^(\+63|0)9\d{9}$/'],
                'password' => ['required', 'string', 'max:72', 'confirmed', Password::min(8)->letters()->numbers()],
            ],
        );

        if ($validator->fails()) {
            foreach ($validator->errors()->all() as $message) {
                $this->error($message);
            }

            return self::FAILURE;
        }

        $validated = $validator->validated();
        $user = new User([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'phone' => $validated['phone'],
            'password' => $validated['password'],
        ]);
        $user->role = UserRole::Admin;
        $user->email_verified_at = now('UTC');
        $user->save();

        $this->info("Created verified admin account for {$user->email}.");

        return self::SUCCESS;
    }
}
