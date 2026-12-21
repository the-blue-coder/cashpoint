<?php

declare(strict_types=1);

namespace App\Service;

use Symfony\Component\Mercure\HubInterface;
use Symfony\Component\Mercure\Update;
use Throwable;

class MercureService
{
    public function __construct(private readonly HubInterface $hub) {}

    public function publish(string $topic, array $data): void
    {
        try {
            $this->hub->publish(new Update(
                $topic,
                json_encode($data, JSON_THROW_ON_ERROR),
            ));
        } catch (Throwable) {
            // Mercure is optional — never break the main request
        }
    }
}
