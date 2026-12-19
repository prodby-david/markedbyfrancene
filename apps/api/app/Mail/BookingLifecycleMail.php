<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;

class BookingLifecycleMail extends Mailable implements ShouldQueue
{
    use Queueable;

    /**
     * @param  array<string, string>  $details
     */
    public function __construct(
        public string $recipientName,
        public string $subjectLine,
        public string $headline,
        public string $intro,
        public array $details = [],
        public ?string $actionUrl = null,
        public ?string $actionLabel = null,
    ) {
        $this->afterCommit();
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: $this->subjectLine,
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'mail.booking-lifecycle',
            with: [
                'recipientName' => $this->recipientName !== '' ? $this->recipientName : 'Client',
                'headline' => $this->headline,
                'intro' => $this->intro,
                'details' => $this->details,
                'actionUrl' => $this->actionUrl,
                'actionLabel' => $this->actionLabel,
            ],
        );
    }
}
