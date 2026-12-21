<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20260508181701 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Rename transaction type values from French to English';
    }

    public function up(Schema $schema): void
    {
        $this->addSql("UPDATE transactions SET type = 'WITHDRAWAL' WHERE type = 'RETRAIT'");
        $this->addSql("UPDATE transactions SET type = 'DEPOSIT' WHERE type = 'DEPOT'");
        $this->addSql("UPDATE transactions SET type = 'TRANSFER' WHERE type = 'TRANSFERT'");
        $this->addSql("UPDATE transactions SET type = 'PROVISIONING' WHERE type = 'APPROVISIONNEMENT'");
        $this->addSql("UPDATE transactions SET type = 'PERSONAL_WITHDRAWAL' WHERE type = 'RETRAIT_PERSONNEL'");
    }

    public function down(Schema $schema): void
    {
        $this->addSql("UPDATE transactions SET type = 'RETRAIT' WHERE type = 'WITHDRAWAL'");
        $this->addSql("UPDATE transactions SET type = 'DEPOT' WHERE type = 'DEPOSIT'");
        $this->addSql("UPDATE transactions SET type = 'TRANSFERT' WHERE type = 'TRANSFER'");
        $this->addSql("UPDATE transactions SET type = 'APPROVISIONNEMENT' WHERE type = 'PROVISIONING'");
        $this->addSql("UPDATE transactions SET type = 'RETRAIT_PERSONNEL' WHERE type = 'PERSONAL_WITHDRAWAL'");
    }
}
