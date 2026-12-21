<?php

declare(strict_types=1);

namespace App\Repository;

use App\Entity\Operator;
use App\Entity\User;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

class OperatorRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, Operator::class);
    }

    public function findOneByGerantAndCode(User $gerant, string $code): ?Operator
    {
        return $this->findOneBy([
            'gerant' => $gerant,
            'code' => $code,
        ]);
    }
}
