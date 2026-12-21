<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20260527063510 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Normalize operator codes: ORANGE -> ORANGE_MONEY, AIRTEL -> AIRTEL_MONEY';
    }

    public function up(Schema $schema): void
    {
        $this->addSql("UPDATE operators SET code = 'ORANGE_MONEY' WHERE code = 'ORANGE'");
        $this->addSql("UPDATE operators SET code = 'AIRTEL_MONEY' WHERE code = 'AIRTEL'");
    }

    public function down(Schema $schema): void
    {
        $this->addSql("UPDATE operators SET code = 'ORANGE' WHERE code = 'ORANGE_MONEY'");
        $this->addSql("UPDATE operators SET code = 'AIRTEL' WHERE code = 'AIRTEL_MONEY'");
    }
}
