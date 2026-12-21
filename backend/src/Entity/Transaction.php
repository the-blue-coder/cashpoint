<?php

declare(strict_types=1);

namespace App\Entity;

use App\Enum\TransactionType;
use App\Repository\TransactionRepository;
use App\State\TransactionStateProcessor;
use ApiPlatform\Doctrine\Orm\Filter\DateFilter;
use ApiPlatform\Doctrine\Orm\Filter\OrderFilter;
use ApiPlatform\Doctrine\Orm\Filter\SearchFilter;
use ApiPlatform\Metadata\ApiFilter;
use ApiPlatform\Metadata\ApiResource;
use ApiPlatform\Metadata\Delete;
use ApiPlatform\Metadata\Get;
use ApiPlatform\Metadata\GetCollection;
use ApiPlatform\Metadata\Patch;
use ApiPlatform\Metadata\Post;
use DateTimeImmutable;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Bridge\Doctrine\Types\UuidType;
use Symfony\Component\Serializer\Annotation\Groups;
use Symfony\Component\Uid\Uuid;
use Symfony\Component\Validator\Constraints as Assert;
use Symfony\Component\Validator\Context\ExecutionContextInterface;

#[ApiResource(
    operations: [
        new GetCollection(security: "is_granted('ROLE_USER')", order: ['createdAt' => 'DESC']),
        new Get(security: "object.getGerant() == user"),
        new Post(security: "is_granted('ROLE_USER')", processor: TransactionStateProcessor::class),
        new Patch(security: "object.getGerant() == user"),
        new Delete(security: "object.getGerant() == user"),
    ],
    normalizationContext: ['groups' => ['transaction:read']],
    denormalizationContext: ['groups' => ['transaction:write']],
    order: ['createdAt' => 'DESC'],
)]
#[ApiFilter(SearchFilter::class, properties: [
    'type' => 'exact',
    'operator' => 'exact',
])]
#[ApiFilter(DateFilter::class, properties: ['createdAt'])]
#[ApiFilter(OrderFilter::class, properties: ['createdAt'], arguments: ['orderParameterName' => 'order'])]
#[ORM\Entity(repositoryClass: TransactionRepository::class)]
#[ORM\Table(name: 'transactions')]
#[ORM\HasLifecycleCallbacks]
#[Assert\Callback('validate')]
class Transaction
{
    #[ORM\Id]
    #[ORM\Column(type: UuidType::NAME, unique: true)]
    #[ORM\GeneratedValue(strategy: 'CUSTOM')]
    #[ORM\CustomIdGenerator(class: 'doctrine.uuid_generator')]
    #[Groups(['transaction:read'])]
    private Uuid $id;

    #[ORM\Column(type: 'string', enumType: TransactionType::class, length: 20)]
    #[Groups(['transaction:read', 'transaction:write'])]
    private TransactionType $type;

    #[ORM\Column]
    #[Groups(['transaction:read', 'transaction:write'])]
    private int $amount;

    #[ORM\Column(nullable: true)]
    #[Groups(['transaction:read', 'transaction:write'])]
    private ?int $commission = null;

    #[ORM\ManyToOne]
    #[ORM\JoinColumn(nullable: true)]
    #[Groups(['transaction:read', 'transaction:write'])]
    private ?Operator $operator = null;

    #[ORM\ManyToOne]
    #[ORM\JoinColumn(nullable: false, onDelete: 'CASCADE')]
    private User $gerant;

    #[ORM\Column(length: 500, nullable: true)]
    #[Groups(['transaction:read', 'transaction:write'])]
    private ?string $note = null;

    #[ORM\Column]
    #[Groups(['transaction:read'])]
    private DateTimeImmutable $createdAt;

    public function getId(): Uuid
    {
        return $this->id;
    }

    public function getType(): TransactionType
    {
        return $this->type;
    }

    public function setType(TransactionType $type): static
    {
        $this->type = $type;

        return $this;
    }

    public function getAmount(): int
    {
        return $this->amount;
    }

    public function setAmount(int $amount): static
    {
        $this->amount = $amount;

        return $this;
    }

    public function getOperator(): ?Operator
    {
        return $this->operator;
    }

    public function setOperator(?Operator $operator): static
    {
        $this->operator = $operator;

        return $this;
    }

    public function getCommission(): ?int
    {
        return $this->commission;
    }

    public function setCommission(?int $commission): static
    {
        $this->commission = $commission;

        return $this;
    }

    public function getGerant(): User
    {
        return $this->gerant;
    }

    public function setGerant(User $gerant): static
    {
        $this->gerant = $gerant;

        return $this;
    }

    public function getNote(): ?string
    {
        return $this->note;
    }

    public function setNote(?string $note): static
    {
        $this->note = $note;

        return $this;
    }

    public function getCreatedAt(): DateTimeImmutable
    {
        return $this->createdAt;
    }

    #[ORM\PrePersist]
    public function onPrePersist(): void
    {
        $this->createdAt = new DateTimeImmutable();
    }

    public function validate(ExecutionContextInterface $context): void
    {
        // Operator required unless type is PROVISIONING or PERSONAL_WITHDRAWAL
        if (
            $this->operator === null &&
            $this->type !== TransactionType::PROVISIONING &&
            $this->type !== TransactionType::PERSONAL_WITHDRAWAL
        ) {
            $context->buildViolation('Operator is required.')
                ->atPath('operator')
                ->addViolation()
            ;
        }

        // Commission required and positive if type is WITHDRAWAL or TRANSFER
        if (
            ($this->type === TransactionType::WITHDRAWAL || $this->type === TransactionType::TRANSFER) &&
            ($this->commission === null || $this->commission <= 0)
        ) {
            $context->buildViolation('Commission must be positive.')
                ->atPath('commission')
                ->addViolation()
            ;
        }
    }
}
