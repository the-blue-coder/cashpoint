<?php

declare(strict_types=1);

namespace App\Tests\Unit\Service;

use App\Entity\User;
use App\Repository\InitialBalanceRepository;
use App\Repository\TransactionRepository;
use App\Service\TransactionService;
use DateTimeImmutable;
use PHPUnit\Framework\TestCase;

class TransactionServiceTest extends TestCase
{
    private TransactionRepository $transactionRepository;
    private InitialBalanceRepository $initialBalanceRepository;
    private TransactionService $service;

    protected function setUp(): void
    {
        $this->transactionRepository = $this->createMock(TransactionRepository::class);
        $this->initialBalanceRepository = $this->createMock(InitialBalanceRepository::class);
        $this->service = new TransactionService(
            $this->transactionRepository,
            $this->initialBalanceRepository,
        );
    }

    public function testGetDashboardStatsIncludesAllTransactionTypes(): void
    {
        $gerant = new User();
        $from = new DateTimeImmutable('2026-05-06');
        $to = new DateTimeImmutable('2026-05-06');

        $this->transactionRepository
            ->expects($this->once())
            ->method('getDateRangeStats')
            ->with($gerant, $from, $to)
            ->willReturn([
                'RETRAIT' => [
                    'total' => 50000,
                    'commission' => 1000,
                    'byOperator' => [],
                ],
                'DEPOT' => [
                    'total' => 30000,
                    'byOperator' => [],
                ],
                'TRANSFERT' => [
                    'total' => 20000,
                    'commission' => 200,
                    'byOperator' => [],
                ],
                'APPROVISIONNEMENT' => [
                    'total' => 15000,
                ],
                'RETRAIT_PERSONNEL' => [
                    'total' => 5000,
                ],
            ])
        ;

        $stats = $this->service->getDashboardStats($gerant, $from, $to);

        $this->assertSame(50000, $stats['totalByType']['RETRAIT']['total']);
        $this->assertSame(1000, $stats['totalByType']['RETRAIT']['commission']);
        $this->assertSame(30000, $stats['totalByType']['DEPOT']['total']);
        $this->assertSame(20000, $stats['totalByType']['TRANSFERT']['total']);
        $this->assertSame(200, $stats['totalByType']['TRANSFERT']['commission']);
        $this->assertSame(15000, $stats['totalByType']['APPROVISIONNEMENT']['total']);
        $this->assertSame(5000, $stats['totalByType']['RETRAIT_PERSONNEL']['total']);
    }

    public function testGetDashboardStatsIncludesCommissionTotalsByOperator(): void
    {
        $gerant = new User();
        $from = new DateTimeImmutable('2026-05-06');
        $to = new DateTimeImmutable('2026-05-06');
        $operatorId = 'orange-uuid';

        $this->transactionRepository
            ->method('getDateRangeStats')
            ->willReturn([
                'RETRAIT' => [
                    'total' => 50000,
                    'commission' => 1000,
                    'byOperator' => [
                        $operatorId => [
                            'total' => 50000,
                            'commission' => 1000,
                        ],
                    ],
                ],
                'DEPOT' => [
                    'total' => 30000,
                    'byOperator' => [],
                ],
                'TRANSFERT' => [
                    'total' => 20000,
                    'commission' => 200,
                    'byOperator' => [
                        $operatorId => [
                            'total' => 20000,
                            'commission' => 200,
                        ],
                    ],
                ],
                'APPROVISIONNEMENT' => [
                    'total' => 0,
                ],
                'RETRAIT_PERSONNEL' => [
                    'total' => 0,
                ],
            ])
        ;

        $stats = $this->service->getDashboardStats($gerant, $from, $to);

        $this->assertSame([
            'total' => 50000,
            'commission' => 1000,
        ], $stats['totalByType']['RETRAIT']['byOperator'][$operatorId]);
        $this->assertSame([
            'total' => 20000,
            'commission' => 200,
        ], $stats['totalByType']['TRANSFERT']['byOperator'][$operatorId]);
    }

    public function testGetDashboardStatsScopesQueryToGivenGerantAndDateRange(): void
    {
        $gerant = new User();
        $from = new DateTimeImmutable('2026-05-01');
        $to = new DateTimeImmutable('2026-05-31');

        $this->transactionRepository
            ->expects($this->once())
            ->method('getDateRangeStats')
            ->with($this->identicalTo($gerant), $from, $to)
            ->willReturn([
                'RETRAIT' => [
                    'total' => 0,
                    'commission' => 0,
                    'byOperator' => [],
                ],
                'DEPOT' => [
                    'total' => 0,
                    'byOperator' => [],
                ],
                'TRANSFERT' => [
                    'total' => 0,
                    'commission' => 0,
                    'byOperator' => [],
                ],
                'APPROVISIONNEMENT' => [
                    'total' => 0,
                ],
                'RETRAIT_PERSONNEL' => [
                    'total' => 0,
                ],
            ])
        ;

        $this->service->getDashboardStats($gerant, $from, $to);
    }

    public function testGetCurrentBalancesCalculatesCashBalanceWithInitialBalance(): void
    {
        $gerant = new User();

        $this->transactionRepository
            ->expects($this->once())
            ->method('getBalanceStats')
            ->with($gerant)
            ->willReturn([
                'cash' => [
                    'deposit' => 100000,
                    'transfer' => 50000,
                    'provisioning' => 30000,
                    'withdrawal' => 40000,
                    'personal_withdrawal' => 10000,
                ],
                'operators' => [],
            ])
        ;

        $this->initialBalanceRepository
            ->expects($this->once())
            ->method('findByGerant')
            ->with($gerant)
            ->willReturn([])
        ;

        $balances = $this->service->getCurrentBalances($gerant);

        // Cash = 0 + 100000 + 50000 + 30000 - 40000 - 10000 = 130000
        $this->assertSame(130000, $balances['cash']);
    }

    public function testGetCurrentBalancesCalculatesCashBalanceWithNoInitialBalance(): void
    {
        $gerant = new User();

        $this->transactionRepository
            ->expects($this->once())
            ->method('getBalanceStats')
            ->with($gerant)
            ->willReturn([
                'cash' => [
                    'deposit' => 0,
                    'transfer' => 0,
                    'provisioning' => 0,
                    'withdrawal' => 0,
                    'personal_withdrawal' => 0,
                ],
                'operators' => [],
            ])
        ;

        $this->initialBalanceRepository
            ->expects($this->once())
            ->method('findByGerant')
            ->with($gerant)
            ->willReturn([])
        ;

        $balances = $this->service->getCurrentBalances($gerant);

        $this->assertSame(0, $balances['cash']);
    }

    public function testGetCurrentBalancesCalculatesOperatorBalancesWithInitialBalance(): void
    {
        $gerant = new User();
        $operatorId = 'orange-uuid';

        // Create initial balance mock with ID and operator references
        $initialBalance = $this->createMock(\App\Entity\InitialBalance::class);
        $operator = $this->createMock(\App\Entity\Operator::class);
        $operatorUuid = $this->createMock(\Symfony\Component\Uid\Uuid::class);

        $operatorUuid
            ->method('toRfc4122')
            ->willReturn($operatorId)
        ;

        $operator
            ->method('getId')
            ->willReturn($operatorUuid)
        ;

        $initialBalance
            ->method('getOperator')
            ->willReturn($operator)
        ;

        $initialBalance
            ->method('getAmount')
            ->willReturn(50000)
        ;

        $this->transactionRepository
            ->expects($this->once())
            ->method('getBalanceStats')
            ->with($gerant)
            ->willReturn([
                'cash' => [
                    'deposit' => 0,
                    'transfer' => 0,
                    'provisioning' => 0,
                    'withdrawal' => 0,
                    'personal_withdrawal' => 0,
                ],
                'operators' => [
                    $operatorId => [
                        'withdrawal' => 80000,
                        'withdrawal_commission' => 2000,
                        'deposit' => 20000,
                        'transfer' => 15000,
                        'transfer_commission' => 300,
                    ],
                ],
            ])
        ;

        $this->initialBalanceRepository
            ->expects($this->once())
            ->method('findByGerant')
            ->with($gerant)
            ->willReturn([$initialBalance])
        ;

        $balances = $this->service->getCurrentBalances($gerant);

        // Operator balance = 50000 + 80000 + 2000 - 20000 - (15000 - 300) = 97300
        $this->assertSame(97300, $balances['operators'][$operatorId]);
    }

    public function testGetCurrentBalancesCalculatesOperatorBalancesWithNoInitialBalance(): void
    {
        $gerant = new User();
        $operatorId = 'orange-uuid';

        $this->transactionRepository
            ->expects($this->once())
            ->method('getBalanceStats')
            ->with($gerant)
            ->willReturn([
                'cash' => [
                    'deposit' => 0,
                    'transfer' => 0,
                    'provisioning' => 0,
                    'withdrawal' => 0,
                    'personal_withdrawal' => 0,
                ],
                'operators' => [
                    $operatorId => [
                        'withdrawal' => 100000,
                        'withdrawal_commission' => 2500,
                        'deposit' => 50000,
                        'transfer' => 30000,
                        'transfer_commission' => 600,
                    ],
                ],
            ])
        ;

        $this->initialBalanceRepository
            ->expects($this->once())
            ->method('findByGerant')
            ->with($gerant)
            ->willReturn([])
        ;

        $balances = $this->service->getCurrentBalances($gerant);

        // Operator balance = 0 + 100000 + 2500 - 50000 - (30000 - 600) = 23100
        $this->assertSame(23100, $balances['operators'][$operatorId]);
    }
}
