<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20260606130000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Rename keycloak_user_id to clerk_user_id in users table';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('ALTER TABLE users RENAME COLUMN keycloak_user_id TO clerk_user_id');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('ALTER TABLE users RENAME COLUMN clerk_user_id TO keycloak_user_id');
    }
}
