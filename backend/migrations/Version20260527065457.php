<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20260527065457 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Add active boolean (default true) to operators';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('ALTER TABLE operators ADD active BOOLEAN NOT NULL DEFAULT TRUE');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('ALTER TABLE operators DROP COLUMN active');
    }
}
