from celery import shared_task
from django.core.mail import send_mail
from django.conf import settings


@shared_task
def send_status_update_email(application_id):
    try:
        from applications.models import Application

        app = Application.objects.select_related(
            'candidate', 'job', 'job__employer'
        ).get(pk=application_id)

        candidate = app.candidate
        job = app.job
        status_display = dict(Application.STATUS_CHOICES).get(app.status, app.status)

        subject = f'Your application status has been updated — {job.title}'
        
        # Fallback text
        message = (
            f'Hi {candidate.first_name or candidate.username},\n\n'
            f'Your application for the position "{job.title}" at '
            f'{job.employer.company_name or job.employer.username} '
            f'has been updated.\n\n'
            f'Current Status: {status_display}\n\n'
        )
        if app.status in ['shortlisted', 'interview_scheduled', 'selected']:
            message += f"Employer: {job.employer.first_name} {job.employer.last_name} ({job.employer.email})\n\n"
        message += "Log in to your Job Portal account to view more details."

        # HTML Message
        html_message = f"""
        <html>
            <body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color: #333; line-height: 1.6; background-color: #f9f9f9; padding: 20px;">
                <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; padding: 30px; border-radius: 8px; box-shadow: 0 4px 6px rgba(0,0,0,0.05);">
                    <h2 style="color: #0d1117; margin-top: 0;">Application Update</h2>
                    <p>Hi <strong>{candidate.first_name or candidate.username}</strong>,</p>
                    <p>Your application for the position <strong>"{job.title}"</strong> at <strong>{job.employer.company_name or job.employer.username}</strong> has been updated.</p>
                    
                    <div style="background-color: #f1f8ff; padding: 16px; border-radius: 6px; border-left: 4px solid #388bfd; margin: 24px 0;">
                        <p style="margin: 0; font-size: 16px;">Current Status: <strong style="color: #0969da; text-transform: uppercase;">{status_display}</strong></p>
                    </div>
        """
        
        if app.status in ['shortlisted', 'interview_scheduled', 'selected']:
            html_message += f"""
                    <div style="background-color: #fafafa; padding: 16px; border-radius: 6px; border: 1px solid #eaeaea; margin: 24px 0;">
                        <h4 style="margin-top: 0; margin-bottom: 12px; color: #444; font-size: 14px; text-transform: uppercase;">Employer Contact</h4>
                        <p style="margin: 4px 0; font-size: 14px;"><strong>Name:</strong> {job.employer.first_name} {job.employer.last_name}</p>
                        <p style="margin: 4px 0; font-size: 14px;"><strong>Email:</strong> <a href="mailto:{job.employer.email}" style="color: #388bfd;">{job.employer.email}</a></p>
            """
            if job.employer.phone:
                html_message += f'<p style="margin: 4px 0; font-size: 14px;"><strong>Phone:</strong> {job.employer.phone}</p>'
            html_message += "</div>"

        html_message += """
                    <p style="color: #666; font-size: 14px;">Log in to your Job Portal account to view more details.</p>
                    <hr style="border: 0; border-top: 1px solid #eaeaea; margin: 24px 0;" />
                    <p style="margin: 0; color: #555;">Best regards,<br><strong style="color: #0d1117;">The Job Portal Team</strong></p>
                </div>
            </body>
        </html>
        """

        send_mail(
            subject=subject,
            message=message,
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[candidate.email],
            fail_silently=False,
            html_message=html_message,
        )

    except Exception as e:
        # Log it but don't crash — email failures shouldn't break the app
        print(f'[send_status_update_email] Failed for application {application_id}: {e}')


@shared_task
def send_interview_notification(interview_id):
    try:
        from interviews.models import Interview

        interview = Interview.objects.select_related(
            'application__candidate',
            'application__job',
            'application__job__employer',
        ).get(pk=interview_id)

        candidate = interview.application.candidate
        job = interview.application.job
        date_str = interview.scheduled_date.strftime('%A, %d %B %Y at %I:%M %p')

        if interview.mode == 'online':
            location_info = f'Meeting Link: {interview.meeting_link}'
        else:
            location_info = f'Location: {interview.location}'

        subject = f'Interview Scheduled — {job.title}'
        
        # Fallback Text
        message = (
            f'Hi {candidate.first_name or candidate.username},\n\n'
            f'Great news! An interview has been scheduled for you.\n\n'
            f'Position: {job.title}\n'
            f'Company: {job.employer.company_name or job.employer.username}\n'
            f'Date & Time: {date_str}\n'
            f'Mode: {interview.get_mode_display()}\n'
            f'{location_info}\n'
        )

        # HTML Message
        location_label = location_info.split(': ', 1)[0]
        location_value = location_info.split(': ', 1)[1] if ': ' in location_info else ""
        link_html = f'<a href="{location_value}" style="color: #388bfd; word-break: break-all;">{location_value}</a>' if 'http' in location_value else f'<span style="color: #0969da;">{location_value}</span>'

        html_message = f"""
        <html>
            <body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color: #333; line-height: 1.6; background-color: #f9f9f9; padding: 20px;">
                <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; padding: 30px; border-radius: 8px; box-shadow: 0 4px 6px rgba(0,0,0,0.05);">
                    <div style="text-align: center; margin-bottom: 24px;">
                        <span style="background-color: #8957e5; color: white; padding: 6px 12px; border-radius: 16px; font-size: 12px; font-weight: bold; text-transform: uppercase; letter-spacing: 1px;">Interview Scheduled</span>
                    </div>
                    <h2 style="color: #0d1117; margin-top: 0;">Hi {candidate.first_name or candidate.username},</h2>
                    <p>Great news! An interview has been scheduled for your application to <strong>"{job.title}"</strong> at <strong>{job.employer.company_name or job.employer.username}</strong>.</p>
                    
                    <div style="background-color: #f3f0ff; padding: 16px; border-radius: 6px; border-left: 4px solid #8957e5; margin: 24px 0;">
                        <p style="margin: 6px 0; font-size: 15px;"><strong>Date & Time:</strong> {date_str}</p>
                        <p style="margin: 6px 0; font-size: 15px;"><strong>Mode:</strong> {interview.get_mode_display()}</p>
                        <p style="margin: 6px 0; font-size: 15px;"><strong>{location_label}:</strong> {link_html}</p>
                    </div>
        """

        if interview.notes:
            html_message += f"""
                    <div style="background-color: #fffbdd; padding: 16px; border-radius: 6px; margin: 24px 0; border: 1px solid #f2e383;">
                        <p style="margin: 0; font-size: 14px; color: #735c0f;"><strong>Notes from Employer:</strong><br/><span style="color: #333;">{interview.notes}</span></p>
                    </div>
            """
            
        html_message += f"""
                    <div style="background-color: #fafafa; padding: 16px; border-radius: 6px; border: 1px solid #eaeaea; margin: 24px 0;">
                        <h4 style="margin-top: 0; margin-bottom: 12px; color: #444; font-size: 14px; text-transform: uppercase;">Employer Contact</h4>
                        <p style="margin: 4px 0; font-size: 14px;"><strong>Name:</strong> {job.employer.first_name} {job.employer.last_name}</p>
                        <p style="margin: 4px 0; font-size: 14px;"><strong>Email:</strong> <a href="mailto:{job.employer.email}" style="color: #388bfd;">{job.employer.email}</a></p>
        """
        if job.employer.phone:
            html_message += f'<p style="margin: 4px 0; font-size: 14px;"><strong>Phone:</strong> {job.employer.phone}</p>'

        html_message += """
                    </div>
                    <p style="color: #666; font-size: 14px;">Please be prepared and reach out to the employer if you have any questions.</p>
                    <hr style="border: 0; border-top: 1px solid #eaeaea; margin: 24px 0;" />
                    <p style="margin: 0; color: #555;">Best of luck!<br><strong style="color: #0d1117;">The Job Portal Team</strong></p>
                </div>
            </body>
        </html>
        """

        send_mail(
            subject=subject,
            message=message,
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[candidate.email],
            fail_silently=False,
            html_message=html_message,
        )

    except Exception as e:
        print(f'[send_interview_notification] Failed for interview {interview_id}: {e}')
