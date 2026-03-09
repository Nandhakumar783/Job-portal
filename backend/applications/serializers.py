from rest_framework import serializers
from authentication.serializers import UserSerializer
from jobs.serializers import JobSerializer
from .models import Application


class ApplicationSerializer(serializers.ModelSerializer):
    job_details = JobSerializer(source='job', read_only=True)
    candidate_details = UserSerializer(source='candidate', read_only=True)
    resume_filename = serializers.ReadOnlyField()

    class Meta:
        model = Application
        fields = [
            'id', 'job', 'job_details', 'candidate', 'candidate_details',
            'resume', 'resume_filename', 'cover_letter', 'status',
            'application_date', 'updated_at',
        ]
        read_only_fields = ['id', 'candidate', 'status', 'application_date', 'updated_at']

    def validate_resume(self, file):
        allowed_extensions = ['.pdf', '.doc', '.docx']
        max_size = 5 * 1024 * 1024  # 5 MB

        import os
        ext = os.path.splitext(file.name)[1].lower()
        if ext not in allowed_extensions:
            raise serializers.ValidationError('Only PDF, DOC, and DOCX files are accepted.')

        if file.size > max_size:
            raise serializers.ValidationError('Resume file must be under 5 MB.')

        return file

    def validate(self, data):
        request = self.context.get('request')
        job = data.get('job')

        if request and job:
            already_applied = Application.objects.filter(
                job=job,
                candidate=request.user,
            ).exists()
            if already_applied:
                raise serializers.ValidationError(
                    {'job': 'You have already applied for this job.'}
                )

        return data


class ApplicationStatusSerializer(serializers.ModelSerializer):
    class Meta:
        model = Application
        fields = ['status']

    def validate_status(self, value):
        valid_values = [choice[0] for choice in Application.STATUS_CHOICES]
        if value not in valid_values:
            raise serializers.ValidationError(f'Invalid status. Choose from: {valid_values}')
        return value
