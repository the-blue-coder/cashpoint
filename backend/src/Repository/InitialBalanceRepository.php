<?php

declare(strict_types=1);

namespace App\Repository;

use App\Entity\InitialBalance;
use App\Entity\Operator;
use App\Entity\User;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

class InitialBalanceRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, InitialBalance::class);
    }

    public function findByGerant(User $gerant): array
    {
        return $this->createQueryBuilder('ib')
            ->where('ib.gerant = :gerant')
            ->setParameter('gerant', $gerant)
            ->orderBy('ib.createdAt', 'DESC')
            ->getQuery()
            ->getResult()
        ;
    }

    public function findCashBalance(User $gerant): ?InitialBalance
    {
        return $this->createQueryBuilder('ib')
            ->where('ib.gerant = :gerant')
            ->andWhere('ib.operator IS NULL')
            ->setParameter('gerant', $gerant)
            ->getQuery()
            ->getOneOrNullResult()
        ;
    }

    public function findOperatorBalance(User $gerant, Operator $operator): ?InitialBalance
    {
        return $this->createQueryBuilder('ib')
            ->where('ib.gerant = :gerant')
            ->andWhere('ib.operator = :operator')
            ->setParameter('gerant', $gerant)
            ->setParameter('operator', $operator)
            ->getQuery()
            ->getOneOrNullResult()
        ;
    }
}
