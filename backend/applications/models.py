import os
from django.db import models
from django.conf import settings
from django.core.exceptions import ValidationError


def resume_upload_path(instance, filename):
    return f'resumes/user_{instance.candidate.id}/{filename}'


def validate_resume(file):
    allowed_extensions = ['.pdf', '.doc', '.docx']
    max_size_mb = 5

    ext = os.path.splitext(file.name)[1].lower()
    if ext not in allowed_extensions:
        raise ValidationError(
            f'Invalid file type. Only PDF, DOC, and DOCX files are allowed.'
        )

    if file.size > max_size_mb * 1024 * 1024:
        raise ValidationError(f'File size must not exceed {max_size_mb} MB.')


class Application(models.Model):
    STATUS_CHOICES = [
        ('applied', 'Applied'),
        ('shortlisted', 'Shortlisted'),
        ('interview_scheduled', 'Interview Scheduled'),
        ('selected', 'Selected'),
        ('rejected', 'Rejected'),
    ]

    job = models.ForeignKey(
        'jobs.Job',
        on_delete=models.CASCADE,
        related_name='applications',
    )
    candidate = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='applications',
        limit_choices_to={'role': 'candidate'},
    )
    resume = models.FileField(
        upload_to=resume_upload_path,
        validators=[validate_resume],
    )
    cover_letter = models.TextField(blank=True, null=True)
    status = models.CharField(max_length=25, choices=STATUS_CHOICES, default='applied')
    application_date = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'applications'
        ordering = ['-application_date']
        unique_together = [('job', 'candidate')]
        indexes = [
            models.Index(fields=['candidate']),
            models.Index(fields=['job']),
            models.Index(fields=['status']),
        ]

    def __str__(self):
        return f"{self.candidate.username} → {self.job.title} [{self.status}]"

    @property
    def resume_filename(self):
        return os.path.basename(self.resume.name) if self.resume else None

    def save(self, *args, **kwargs):
        # Check if this is an update (not a fresh creation)
        if self.pk:
            try:
                old = Application.objects.get(pk=self.pk)
                status_changed = old.status != self.status
            except Application.DoesNotExist:
                status_changed = False

            if status_changed:
                # Trigger async email notification when status changes
                super().save(*args, **kwargs)
                from notifications.tasks import send_status_update_email
                send_status_update_email.delay(self.pk)
                return

        super().save(*args, **kwargs)
