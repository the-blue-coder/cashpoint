<?php

declare(strict_types=1);

namespace App\EventSubscriber;

use App\Entity\InitialBalance;
use App\Entity\Transaction;
use App\Service\MercureService;
use Doctrine\Bundle\DoctrineBundle\Attribute\AsDoctrineListener;
use Doctrine\ORM\Event\PostFlushEventArgs;
use Doctrine\ORM\Events;
use Doctrine\Persistence\Event\LifecycleEventArgs;

#[AsDoctrineListener(Events::postPersist)]
#[AsDoctrineListener(Events::postUpdate)]
#[AsDoctrineListener(Events::postRemove)]
#[AsDoctrineListener(Events::postFlush)]
class DashboardChangeSubscriber
{
    private bool $hasPendingUpdate = false;

    public function __construct(private readonly MercureService $mercureService) {}

    public function postPersist(LifecycleEventArgs $args): void
    {
        $this->collect($args->getObject());
    }

    public function postUpdate(LifecycleEventArgs $args): void
    {
        $this->collect($args->getObject());
    }

    public function postRemove(LifecycleEventArgs $args): void
    {
        $this->collect($args->getObject());
    }

    public function postFlush(PostFlushEventArgs $args): void
    {
        if (!$this->hasPendingUpdate) {
            return;
        }

        $this->hasPendingUpdate = false;

        $this->mercureService->publish('/dashboard', [
            'updated' => true,
        ]);
    }

    private function collect(object $entity): void
    {
        if ($entity instanceof Transaction || $entity instanceof InitialBalance) {
            $this->hasPendingUpdate = true;
        }
    }
}
