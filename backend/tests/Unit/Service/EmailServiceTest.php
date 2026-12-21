<?php

declare(strict_types=1);

namespace App\Tests\Unit\Service;

use App\Service\EmailService;
use PHPUnit\Framework\TestCase;
use RuntimeException;
use Symfony\Component\Mailer\MailerInterface;
use Symfony\Component\Mime\Email;

class EmailServiceTest extends TestCase
{
	private const MAILER_FROM = 'contact@example.com';
	private const BACKUP_ALERT_TO = 'alerts@example.org';
	private const APP_NAME = 'Cashpoint';

	public function testSendBackupErrorSendsFromMailerFromToBackupAlertRecipient(): void
	{
		$mailer = $this->createMock(MailerInterface::class);
		$mailer
			->expects($this->once())
			->method('send')
			->with($this->callback(function (Email $email): bool {
				$this->assertSame(self::BACKUP_ALERT_TO, $email->getTo()[0]->getAddress());
				$this->assertCount(1, $email->getTo());
				$this->assertSame(self::MAILER_FROM, $email->getFrom()[0]->getAddress());
				$this->assertSame(self::APP_NAME, $email->getFrom()[0]->getName());

				return true;
			}))
		;

		$this->createService($mailer)->sendBackupError('dump failed', 'pg_dump exited with code 1');
	}

	public function testSendBackupErrorSwallowsMailerFailure(): void
	{
		$mailer = $this->createMock(MailerInterface::class);
		$mailer
			->expects($this->once())
			->method('send')
			->willThrowException(new RuntimeException('SMTP down'))
		;

		$this->createService($mailer)->sendBackupError('dump failed', 'pg_dump exited with code 1');
	}

	private function createService(MailerInterface $mailer): EmailService
	{
		return new EmailService(
			$mailer,
			self::MAILER_FROM,
			self::BACKUP_ALERT_TO,
			self::APP_NAME,
		);
	}
}
