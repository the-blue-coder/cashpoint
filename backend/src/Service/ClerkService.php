<?php

declare(strict_types=1);

namespace App\Service;

use App\Entity\Operator;
use App\Entity\User;
use App\Repository\OperatorRepository;
use App\Repository\UserRepository;
use Doctrine\ORM\EntityManagerInterface;

class ClerkService
{
    private const DEFAULT_OPERATORS = [
        [
            'code' => 'ORANGE_MONEY',
            'name' => 'Orange Money',
        ],
        [
            'code' => 'MVOLA',
            'name' => 'MVola',
        ],
        [
            'code' => 'AIRTEL_MONEY',
            'name' => 'Airtel Money',
        ],
    ];

    public function __construct(
        private UserRepository $userRepository,
        private OperatorRepository $operatorRepository,
        private EntityManagerInterface $em,
    ) {}

    public function handle(string $eventType, array $data): void
    {
        match ($eventType) {
            'user.created' => $this->handleUserCreated($data),
            'user.updated' => $this->handleUserUpdated($data),
            'user.deleted' => $this->handleUserDeleted($data),
            default => null,
        };
    }

    public function ensureUser(string $clerkUserId, ?string $email = null): User
    {
        $user = $this->userRepository->findByClerkUserId($clerkUserId);

        if ($user) {
            return $user;
        }

        $user = new User();
        $user->setClerkUserId($clerkUserId);
        $user->setEmail($email ?? "{$clerkUserId}@clerk.local");

        $this->em->persist($user);
        $this->em->flush();

        $this->seedDefaultOperators($user);

        return $user;
    }

    private function handleUserCreated(array $data): void
    {
        $clerkUserId = $data['id'] ?? '';

        if (!$clerkUserId) {
            return;
        }

        $this->ensureUser($clerkUserId, $this->extractPrimaryEmail($data));
    }

    private function handleUserUpdated(array $data): void
    {
        $clerkUserId = $data['id'] ?? '';
        $user = $clerkUserId ? $this->userRepository->findByClerkUserId($clerkUserId) : null;

        if (!$user) {
            return;
        }

        $email = $this->extractPrimaryEmail($data);

        if ($email) {
            $user->setEmail($email);
            $this->em->flush();
        }
    }

    private function handleUserDeleted(array $data): void
    {
        $clerkUserId = $data['id'] ?? '';
        $user = $clerkUserId ? $this->userRepository->findByClerkUserId($clerkUserId) : null;

        if (!$user) {
            return;
        }

        $this->em->remove($user);
        $this->em->flush();
    }

    private function seedDefaultOperators(User $user): void
    {
        foreach (self::DEFAULT_OPERATORS as $defaults) {
            $existing = $this->operatorRepository->findOneByGerantAndCode($user, $defaults['code']);

            if ($existing) {
                continue;
            }

            $operator = new Operator();
            $operator->setGerant($user);
            $operator->setCode($defaults['code']);
            $operator->setName($defaults['name']);

            $this->em->persist($operator);
        }

        $this->em->flush();
    }

    private function extractPrimaryEmail(array $data): ?string
    {
        $primaryEmailId = $data['primary_email_address_id'] ?? null;

        foreach ($data['email_addresses'] ?? [] as $emailData) {
            if (($emailData['id'] ?? null) === $primaryEmailId) {
                return $emailData['email_address'] ?? null;
            }
        }

        return null;
    }
}
