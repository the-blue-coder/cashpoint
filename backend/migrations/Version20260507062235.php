<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20260507062235 extends AbstractMigration
{
    public function getDescription(): string
    {
        return '';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('CREATE TABLE initial_balances (id UUID NOT NULL, amount INT NOT NULL, created_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL, updated_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL, gerant_id UUID NOT NULL, operator_id UUID DEFAULT NULL, PRIMARY KEY (id))');
        $this->addSql('CREATE INDEX IDX_991EBDBFA500A924 ON initial_balances (gerant_id)');
        $this->addSql('CREATE INDEX IDX_991EBDBF584598A3 ON initial_balances (operator_id)');
        $this->addSql('ALTER TABLE initial_balances ADD CONSTRAINT FK_991EBDBFA500A924 FOREIGN KEY (gerant_id) REFERENCES users (id) NOT DEFERRABLE');
        $this->addSql('ALTER TABLE initial_balances ADD CONSTRAINT FK_991EBDBF584598A3 FOREIGN KEY (operator_id) REFERENCES operators (id) NOT DEFERRABLE');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('ALTER TABLE initial_balances DROP CONSTRAINT FK_991EBDBFA500A924');
        $this->addSql('ALTER TABLE initial_balances DROP CONSTRAINT FK_991EBDBF584598A3');
        $this->addSql('DROP TABLE initial_balances');
    }
}
