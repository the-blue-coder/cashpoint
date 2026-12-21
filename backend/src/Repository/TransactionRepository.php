<?php

declare(strict_types=1);

namespace App\Repository;

use App\Entity\Transaction;
use App\Entity\User;
use App\Enum\TransactionType;
use DateTimeImmutable;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

class TransactionRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, Transaction::class);
    }

    /**
     * @param array{type?: TransactionType, operator?: string, from?: DateTimeImmutable, to?: DateTimeImmutable} $filters
     */
    public function findByGerant(User $gerant, array $filters = []): array
    {
        $qb = $this->createQueryBuilder('t')
            ->where('t.gerant = :gerant')
            ->setParameter('gerant', $gerant)
            ->orderBy('t.createdAt', 'DESC')
        ;

        if (isset($filters['type'])) {
            $qb->andWhere('t.type = :type')
                ->setParameter('type', $filters['type'])
            ;
        }

        if (isset($filters['operator'])) {
            $qb->andWhere('t.operator = :operator')
                ->setParameter('operator', $filters['operator'])
            ;
        }

        if (isset($filters['from'])) {
            $qb->andWhere('t.createdAt >= :from')
                ->setParameter('from', $filters['from'])
            ;
        }

        if (isset($filters['to'])) {
            $qb->andWhere('t.createdAt <= :to')
                ->setParameter('to', $filters['to'])
            ;
        }

        return $qb->getQuery()->getResult();
    }

    /**
     * Returns total amounts grouped by type and by operator for a given day.
     *
     * @return array{byType: array<string, int>, byOperator: array<string, int>}
     */
    public function getDailyStats(User $gerant, DateTimeImmutable $date): array
    {
        $start = $date->setTime(0, 0, 0);
        $end = $date->setTime(23, 59, 59);

        $byTypeRows = $this->createQueryBuilder('t')
            ->select('t.type, SUM(t.amount) as total')
            ->where('t.gerant = :gerant')
            ->andWhere('t.createdAt BETWEEN :start AND :end')
            ->setParameter('gerant', $gerant)
            ->setParameter('start', $start)
            ->setParameter('end', $end)
            ->groupBy('t.type')
            ->getQuery()
            ->getResult()
        ;

        $byOperatorRows = $this->createQueryBuilder('t')
            ->select('IDENTITY(t.operator) as operatorId, SUM(t.amount) as total')
            ->where('t.gerant = :gerant')
            ->andWhere('t.createdAt BETWEEN :start AND :end')
            ->setParameter('gerant', $gerant)
            ->setParameter('start', $start)
            ->setParameter('end', $end)
            ->groupBy('t.operator')
            ->getQuery()
            ->getResult()
        ;

        $byType = [];
        foreach ($byTypeRows as $row) {
            $byType[$row['type']->value] = (int) $row['total'];
        }

        $byOperator = [];
        foreach ($byOperatorRows as $row) {
            $byOperator[$row['operatorId']] = (int) $row['total'];
        }

        return [
            'byType' => $byType,
            'byOperator' => $byOperator,
        ];
    }

    /**
     * @return array{cash: array<string, int>, operators: array<string, array<string, int>>}
     */
    public function getBalanceStats(User $gerant): array
    {
        $cashRows = $this->createQueryBuilder('t')
            ->select('t.type, SUM(t.amount) as total')
            ->where('t.gerant = :gerant')
            ->andWhere('t.operator IS NULL')
            ->setParameter('gerant', $gerant)
            ->groupBy('t.type')
            ->getQuery()
            ->getResult()
        ;

        $cash = [
            'deposit' => 0,
            'transfer' => 0,
            'provisioning' => 0,
            'withdrawal' => 0,
            'personal_withdrawal' => 0,
        ];

        foreach ($cashRows as $row) {
            $cash[strtolower($row['type']->value)] = (int) $row['total'];
        }

        $operatorRows = $this->createQueryBuilder('t')
            ->select('IDENTITY(t.operator) as operatorId, t.type, SUM(t.amount) as total, SUM(t.commission) as commission')
            ->where('t.gerant = :gerant')
            ->andWhere('t.operator IS NOT NULL')
            ->setParameter('gerant', $gerant)
            ->groupBy('t.operator, t.type')
            ->getQuery()
            ->getResult()
        ;

        $operators = [];

        foreach ($operatorRows as $row) {
            $operatorId = $row['operatorId'];
            $type = $row['type']->value;
            $total = (int) $row['total'];
            $commission = (int) ($row['commission'] ?? 0);

            if (!isset($operators[$operatorId])) {
                $operators[$operatorId] = [
                    'withdrawal' => 0,
                    'withdrawal_commission' => 0,
                    'deposit' => 0,
                    'transfer' => 0,
                    'transfer_commission' => 0,
                ];
            }

            if ($type === 'WITHDRAWAL') {
                $operators[$operatorId]['withdrawal'] = $total;
                $operators[$operatorId]['withdrawal_commission'] = $commission;
            } elseif ($type === 'DEPOSIT') {
                $operators[$operatorId]['deposit'] = $total;
            } elseif ($type === 'TRANSFER') {
                $operators[$operatorId]['transfer'] = $total;
                $operators[$operatorId]['transfer_commission'] = $commission;
            }
        }

        return [
            'cash' => $cash,
            'operators' => $operators,
        ];
    }

    /**
     * @return array{WITHDRAWAL: array{total: int, commission: int, byOperator: array}, DEPOSIT: array{total: int, byOperator: array}, TRANSFER: array{total: int, commission: int, byOperator: array}, PROVISIONING: array{total: int}, PERSONAL_WITHDRAWAL: array{total: int}}
     */
    public function getDateRangeStats(User $gerant, DateTimeImmutable $from, DateTimeImmutable $to): array
    {
        $start = $from->setTime(0, 0, 0);
        $end = $to->setTime(23, 59, 59);

        $byTypeRows = $this->createQueryBuilder('t')
            ->select('t.type, SUM(t.amount) as total, SUM(t.commission) as commission')
            ->where('t.gerant = :gerant')
            ->andWhere('t.createdAt BETWEEN :start AND :end')
            ->setParameter('gerant', $gerant)
            ->setParameter('start', $start)
            ->setParameter('end', $end)
            ->groupBy('t.type')
            ->getQuery()
            ->getResult()
        ;

        $byTypeAndOperatorRows = $this->createQueryBuilder('t')
            ->select('t.type, IDENTITY(t.operator) as operatorId, SUM(t.amount) as total, SUM(t.commission) as commission')
            ->where('t.gerant = :gerant')
            ->andWhere('t.createdAt BETWEEN :start AND :end')
            ->andWhere('t.operator IS NOT NULL')
            ->setParameter('gerant', $gerant)
            ->setParameter('start', $start)
            ->setParameter('end', $end)
            ->groupBy('t.type, t.operator')
            ->getQuery()
            ->getResult()
        ;

        $totalByType = [
            'WITHDRAWAL' => [
                'total' => 0,
                'commission' => 0,
                'byOperator' => [],
            ],
            'DEPOSIT' => [
                'total' => 0,
                'byOperator' => [],
            ],
            'TRANSFER' => [
                'total' => 0,
                'commission' => 0,
                'byOperator' => [],
            ],
            'PROVISIONING' => [
                'total' => 0,
            ],
            'PERSONAL_WITHDRAWAL' => [
                'total' => 0,
            ],
        ];

        foreach ($byTypeRows as $row) {
            $type = $row['type']->value;
            $totalByType[$type]['total'] = (int) $row['total'];
            if (isset($row['commission'])) {
                $totalByType[$type]['commission'] = (int) ($row['commission'] ?? 0);
            }
        }

        foreach ($byTypeAndOperatorRows as $row) {
            $type = $row['type']->value;
            $operatorId = $row['operatorId'];
            $total = (int) $row['total'];
            $commission = (int) ($row['commission'] ?? 0);

            if ($type === 'WITHDRAWAL' || $type === 'TRANSFER') {
                $totalByType[$type]['byOperator'][$operatorId] = [
                    'total' => $total,
                    'commission' => $commission,
                ];
            } else {
                $totalByType[$type]['byOperator'][$operatorId] = $total;
            }
        }

        return $totalByType;
    }
}
