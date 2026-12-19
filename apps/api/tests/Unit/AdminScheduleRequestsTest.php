<?php

namespace Tests\Unit;

use App\Http\Requests\Admin\AdminRescheduleBookingRequest;
use App\Http\Requests\Admin\StoreAvailabilityOverrideRequest;
use App\Http\Requests\Admin\UpdateAvailabilityRulesRequest;
use App\Support\DatabaseErrorClassifier;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Validator;
use PDOException;
use ReflectionMethod;
use Tests\TestCase;

class AdminScheduleRequestsTest extends TestCase
{
    public function test_time_normalization_trait_works_across_admin_requests(): void
    {
        $reschedule = $this->prepareFormRequest(AdminRescheduleBookingRequest::class, [
            'date' => '2026-12-20',
            'start_time' => '13:30:00',
        ]);
        $this->assertSame('13:30', $reschedule->input('start_time'));
        $this->assertFalse(Validator::make($reschedule->all(), $reschedule->rules())->fails());

        $override = $this->prepareFormRequest(StoreAvailabilityOverrideRequest::class, [
            'date' => '2026-12-20',
            'is_closed' => false,
            'start_time' => '09:00:00',
            'end_time' => '18:00:00',
        ]);
        $this->assertSame('09:00', $override->input('start_time'));
        $this->assertSame('18:00', $override->input('end_time'));
        $this->assertFalse(Validator::make($override->all(), $override->rules())->fails());

        $rules = $this->prepareFormRequest(UpdateAvailabilityRulesRequest::class, [
            'rules' => [
                [
                    'day_of_week' => 1,
                    'start_time' => '09:00:00',
                    'end_time' => '17:00:00',
                    'is_active' => true,
                ],
            ],
        ]);
        $this->assertSame('09:00', $rules->input('rules.0.start_time'));
        $this->assertSame('17:00', $rules->input('rules.0.end_time'));
        $this->assertFalse(Validator::make($rules->all(), $rules->rules())->fails());
    }

    public function test_database_error_classifier_recognizes_pgsql_and_sqlite_sqlstates(): void
    {
        $exclusion = $this->makeQueryException('23P01', 'SQLSTATE[23P01]: Exclusion violation: bookings_no_overlap_active');
        $deadlock = $this->makeQueryException('40P01', 'SQLSTATE[40P01]: Deadlock detected');
        $uniquePg = $this->makeQueryException('23505', 'SQLSTATE[23505]: Unique violation: duplicate key value violates unique constraint "bookings_reference_code_unique"');
        $fkPg = $this->makeQueryException('23503', 'SQLSTATE[23503]: Foreign key violation');

        $this->assertTrue(DatabaseErrorClassifier::isExclusionConflict($exclusion));
        $this->assertFalse(DatabaseErrorClassifier::isExclusionConflict($deadlock));
        $this->assertTrue(DatabaseErrorClassifier::isDeadlock($deadlock));
        $this->assertTrue(DatabaseErrorClassifier::isUniqueViolation($uniquePg, 'reference_code'));
        $this->assertFalse(DatabaseErrorClassifier::isUniqueViolation($uniquePg, 'object_key'));
        $this->assertTrue(DatabaseErrorClassifier::isForeignKeyViolation($fkPg));
    }

    private function makeQueryException(string $sqlState, string $message): QueryException
    {
        $pdoException = new PDOException($message);
        $pdoException->errorInfo = [$sqlState, 0, $message];

        return new QueryException('pgsql', 'SELECT 1', [], $pdoException);
    }

    /**
     * @template T of FormRequest
     *
     * @param  class-string<T>  $class
     * @param  array<string, mixed>  $payload
     * @return T
     */
    private function prepareFormRequest(string $class, array $payload): FormRequest
    {
        /** @var T $request */
        $request = $class::create('/', 'POST', $payload);

        $prepare = new ReflectionMethod($request, 'prepareForValidation');
        $prepare->setAccessible(true);
        $prepare->invoke($request);

        return $request;
    }
}
