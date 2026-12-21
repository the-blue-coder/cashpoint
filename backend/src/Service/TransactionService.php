<?php

declare(strict_types=1);

namespace App\Service;

use App\Entity\User;
use App\Repository\InitialBalanceRepository;
use App\Repository\TransactionRepository;
use DateTimeImmutable;

class TransactionService
{
    public function __construct(
        private TransactionRepository $transactionRepository,
        private InitialBalanceRepository $initialBalanceRepository,
    ) {}

    public function getDashboardStats(User $gerant, DateTimeImmutable $from, DateTimeImmutable $to): array
    {
        $totalByType = $this->transactionRepository->getDateRangeStats($gerant, $from, $to);

        return [
            'totalByType' => $totalByType,
        ];
    }

    public function getCurrentBalances(User $gerant): array
    {
        $balanceStats = $this->transactionRepository->getBalanceStats($gerant);
        $initialBalances = $this->initialBalanceRepository->findByGerant($gerant);

        $initialCash = 0;
        $initialOperatorBalances = [];

        foreach ($initialBalances as $ib) {
            if ($ib->getOperator() === null) {
                $initialCash = $ib->getAmount();
            } else {
                $initialOperatorBalances[$ib->getOperator()->getId()->toRfc4122()] = $ib->getAmount();
            }
        }

        $cash = $initialCash
            + $balanceStats['cash']['deposit']
            + $balanceStats['cash']['transfer']
            + $balanceStats['cash']['provisioning']
            - $balanceStats['cash']['withdrawal']
            - $balanceStats['cash']['personal_withdrawal']
        ;

        $operators = [];
        foreach ($balanceStats['operators'] as $operatorId => $stats) {
            $initialSolde = $initialOperatorBalances[$operatorId] ?? 0;

            $operators[$operatorId] = $initialSolde
                + $stats['withdrawal'] + $stats['withdrawal_commission']
                - $stats['deposit']
                - ($stats['transfer'] - $stats['transfer_commission'])
            ;
        }

        return [
            'cash' => $cash,
            'operators' => $operators,
        ];
    }
}
