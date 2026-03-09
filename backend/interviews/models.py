from django.db import models
from django.core.exceptions import ValidationError


class Interview(models.Model):
    MODE_CHOICES = [
        ('online', 'Online'),
        ('in_person', 'In Person'),
    ]

    application = models.ForeignKey(
        'applications.Application',
        on_delete=models.CASCADE,
        related_name='interviews',
    )
    scheduled_date = models.DateTimeField()
    mode = models.CharField(max_length=15, choices=MODE_CHOICES)
    meeting_link = models.URLField(blank=True, null=True)
    location = models.TextField(blank=True, null=True)
    notes = models.TextField(blank=True, null=True)
    is_completed = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'interviews'
        ordering = ['scheduled_date']

    def __str__(self):
        return (
            f"Interview for {self.application.candidate.username} "
            f"on {self.scheduled_date.strftime('%Y-%m-%d %H:%M')}"
        )

    def clean(self):
        if self.mode == 'online' and not self.meeting_link:
            raise ValidationError({'meeting_link': 'A meeting link is required for online interviews.'})
        if self.mode == 'in_person' and not self.location:
            raise ValidationError({'location': 'A location is required for in-person interviews.'})

    def save(self, *args, **kwargs):
        self.full_clean()  # run clean() before saving
        is_new = self.pk is None
        super().save(*args, **kwargs)

        if is_new:
            # Update the application status automatically
            app = self.application
            app.status = 'interview_scheduled'
            # Save without triggering the application's own status-change email
            # since we'll send the interview notification instead
            from django.db import models as django_models
            type(app).objects.filter(pk=app.pk).update(status='interview_scheduled')

            # Send interview notification email
            from notifications.tasks import send_interview_notification
            send_interview_notification.delay(self.pk)
