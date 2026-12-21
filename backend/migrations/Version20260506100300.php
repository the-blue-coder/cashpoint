<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20260506100300 extends AbstractMigration
{
    public function getDescription(): string
    {
        return '';
    }

    public function up(Schema $schema): void
    {
        // this up() migration is auto-generated, please modify it to your needs
        $this->addSql('CREATE TABLE operators (id UUID NOT NULL, name VARCHAR(255) NOT NULL, code VARCHAR(50) NOT NULL, is_active BOOLEAN NOT NULL, created_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL, updated_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL, PRIMARY KEY (id))');
        $this->addSql('CREATE UNIQUE INDEX uniq_operator_code ON operators (code)');
        $this->addSql('CREATE TABLE transactions (id UUID NOT NULL, type VARCHAR(20) NOT NULL, amount INT NOT NULL, note VARCHAR(500) DEFAULT NULL, created_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL, operator_id UUID NOT NULL, gerant_id UUID NOT NULL, PRIMARY KEY (id))');
        $this->addSql('CREATE INDEX IDX_EAA81A4C584598A3 ON transactions (operator_id)');
        $this->addSql('CREATE INDEX IDX_EAA81A4CA500A924 ON transactions (gerant_id)');
        $this->addSql('ALTER TABLE transactions ADD CONSTRAINT FK_EAA81A4C584598A3 FOREIGN KEY (operator_id) REFERENCES operators (id) NOT DEFERRABLE');
        $this->addSql('ALTER TABLE transactions ADD CONSTRAINT FK_EAA81A4CA500A924 FOREIGN KEY (gerant_id) REFERENCES users (id) NOT DEFERRABLE');
    }

    public function down(Schema $schema): void
    {
        // this down() migration is auto-generated, please modify it to your needs
        $this->addSql('ALTER TABLE transactions DROP CONSTRAINT FK_EAA81A4C584598A3');
        $this->addSql('ALTER TABLE transactions DROP CONSTRAINT FK_EAA81A4CA500A924');
        $this->addSql('DROP TABLE operators');
        $this->addSql('DROP TABLE transactions');
    }
}
