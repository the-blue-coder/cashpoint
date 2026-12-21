<?php

declare(strict_types=1);

namespace App\Service;

use Symfony\Component\DependencyInjection\Attribute\Autowire;
use Symfony\Component\Mailer\MailerInterface;
use Symfony\Component\Mime\Address;
use Symfony\Component\Mime\Email;
use Throwable;

class EmailService
{
	public function __construct(
		private readonly MailerInterface $mailer,
		#[Autowire(env: 'MAILER_FROM')]
		private readonly string $mailerFrom,
		#[Autowire(env: 'BACKUP_ALERT_TO')]
		private readonly string $backupAlertTo,
		#[Autowire('%app.name%')]
		private readonly string $appName,
	) {}

	public function sendBackupError(string $subject, string $detail): void
	{
		try {
			$email = (new Email())
				->from($this->sender($this->mailerFrom))
				->to($this->backupAlertTo)
				->subject("[{$this->appName}] Backup error: {$subject}")
				->text($detail)
			;
			$this->mailer->send($email);
		} catch (Throwable) {
			// Email failure must never mask the original error
		}
	}

	private function sender(string $address): Address
	{
		return new Address($address, $this->appName);
	}
}
