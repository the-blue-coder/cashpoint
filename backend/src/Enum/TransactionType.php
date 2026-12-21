<?php

declare(strict_types=1);

namespace App\Enum;

enum TransactionType: string
{
    case WITHDRAWAL = 'WITHDRAWAL';
    case DEPOSIT = 'DEPOSIT';
    case TRANSFER = 'TRANSFER';
    case PROVISIONING = 'PROVISIONING';
    case PERSONAL_WITHDRAWAL = 'PERSONAL_WITHDRAWAL';
}
