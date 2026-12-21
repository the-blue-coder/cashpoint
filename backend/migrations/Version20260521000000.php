<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20260521000000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Clerk auth migration: drop password reset tokens and password/google_id from users, add clerk_user_id, scope operators per gerant';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('DROP TABLE IF EXISTS password_reset_tokens');

        // Pre-Clerk users cannot authenticate with the new system.
        // Wipe all user-dependent data before adding NOT NULL columns.
        $this->addSql('DELETE FROM initial_balances');
        $this->addSql('DELETE FROM transactions');
        $this->addSql('DELETE FROM operators');
        $this->addSql('DELETE FROM users');

        $this->addSql('ALTER TABLE users DROP COLUMN IF EXISTS password');
        $this->addSql('ALTER TABLE users DROP COLUMN IF EXISTS google_id');
        $this->addSql('ALTER TABLE users ADD clerk_user_id VARCHAR(255) NOT NULL');
        $this->addSql('CREATE UNIQUE INDEX UNIQ_1483A5E9C9B89C56 ON users (clerk_user_id)');

        $this->addSql('DROP INDEX IF EXISTS uniq_operator_code');
        $this->addSql('ALTER TABLE operators ADD gerant_id UUID NOT NULL');
        $this->addSql('ALTER TABLE operators ADD CONSTRAINT FK_C6F999E1A500A924 FOREIGN KEY (gerant_id) REFERENCES users (id) ON DELETE CASCADE NOT DEFERRABLE');
        $this->addSql('CREATE INDEX IDX_C6F999E1A500A924 ON operators (gerant_id)');
        $this->addSql('CREATE UNIQUE INDEX uniq_operator_gerant_code ON operators (gerant_id, code)');

        // Cascade delete from User down to dependent rows (transactions, initial balances)
        $this->addSql('ALTER TABLE transactions DROP CONSTRAINT FK_EAA81A4CA500A924');
        $this->addSql('ALTER TABLE transactions ADD CONSTRAINT FK_EAA81A4CA500A924 FOREIGN KEY (gerant_id) REFERENCES users (id) ON DELETE CASCADE NOT DEFERRABLE');
        $this->addSql('ALTER TABLE initial_balances DROP CONSTRAINT FK_991EBDBFA500A924');
        $this->addSql('ALTER TABLE initial_balances ADD CONSTRAINT FK_991EBDBFA500A924 FOREIGN KEY (gerant_id) REFERENCES users (id) ON DELETE CASCADE NOT DEFERRABLE');
        $this->addSql('ALTER TABLE initial_balances DROP CONSTRAINT FK_991EBDBF584598A3');
        $this->addSql('ALTER TABLE initial_balances ADD CONSTRAINT FK_991EBDBF584598A3 FOREIGN KEY (operator_id) REFERENCES operators (id) ON DELETE CASCADE NOT DEFERRABLE');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('DROP INDEX IF EXISTS uniq_operator_gerant_code');
        $this->addSql('DROP INDEX IF EXISTS IDX_C6F999E1A500A924');
        $this->addSql('ALTER TABLE operators DROP CONSTRAINT IF EXISTS FK_C6F999E1A500A924');
        $this->addSql('ALTER TABLE operators DROP COLUMN gerant_id');
        $this->addSql('CREATE UNIQUE INDEX uniq_operator_code ON operators (code)');

        $this->addSql('DROP INDEX IF EXISTS UNIQ_1483A5E9C9B89C56');
        $this->addSql('ALTER TABLE users DROP COLUMN clerk_user_id');
        $this->addSql('ALTER TABLE users ADD password VARCHAR(255) DEFAULT NULL');
        $this->addSql('ALTER TABLE users ADD google_id VARCHAR(255) DEFAULT NULL');

        $this->addSql('CREATE TABLE password_reset_tokens (id UUID NOT NULL, token VARCHAR(255) NOT NULL, expires_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL, used_at TIMESTAMP(0) WITHOUT TIME ZONE DEFAULT NULL, created_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL, user_id UUID NOT NULL, PRIMARY KEY (id))');
        $this->addSql('CREATE UNIQUE INDEX UNIQ_3967A2165F37A13B ON password_reset_tokens (token)');
        $this->addSql('CREATE INDEX IDX_3967A216A76ED395 ON password_reset_tokens (user_id)');
        $this->addSql('ALTER TABLE password_reset_tokens ADD CONSTRAINT FK_3967A216A76ED395 FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE NOT DEFERRABLE');
    }
}
