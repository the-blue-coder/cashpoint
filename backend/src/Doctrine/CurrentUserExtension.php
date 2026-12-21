<?php

declare(strict_types=1);

namespace App\Doctrine;

use ApiPlatform\Doctrine\Orm\Extension\QueryCollectionExtensionInterface;
use ApiPlatform\Doctrine\Orm\Util\QueryNameGeneratorInterface;
use ApiPlatform\Metadata\Operation;
use App\Entity\InitialBalance;
use App\Entity\Operator;
use App\Entity\Transaction;
use Doctrine\ORM\QueryBuilder;
use Symfony\Bundle\SecurityBundle\Security;
use Symfony\Component\Security\Core\Exception\AccessDeniedException;

class CurrentUserExtension implements QueryCollectionExtensionInterface
{
    private const SCOPED_ENTITIES = [
        Operator::class,
        Transaction::class,
        InitialBalance::class,
    ];

    public function __construct(
        private Security $security,
    ) {}

    public function applyToCollection(
        QueryBuilder $queryBuilder,
        QueryNameGeneratorInterface $queryNameGenerator,
        string $resourceClass,
        ?Operation $operation = null,
        array $context = [],
    ): void {
        if (!in_array($resourceClass, self::SCOPED_ENTITIES, true)) {
            return;
        }

        $user = $this->security->getUser();

        if (!$user) {
            throw new AccessDeniedException();
        }

        $rootAlias = $queryBuilder->getRootAliases()[0];
        $paramName = $queryNameGenerator->generateParameterName('currentUser');

        $queryBuilder
            ->andWhere(sprintf('%s.gerant = :%s', $rootAlias, $paramName))
            ->setParameter($paramName, $user)
        ;
    }
}
