from rest_framework import serializers
from applications.serializers import ApplicationSerializer
from .models import Interview


class InterviewSerializer(serializers.ModelSerializer):
    application_details = ApplicationSerializer(source='application', read_only=True)
    candidate_name = serializers.SerializerMethodField()
    candidate_email = serializers.SerializerMethodField()
    job_title = serializers.SerializerMethodField()

    class Meta:
        model = Interview
        fields = [
            'id', 'application', 'application_details',
            'candidate_name', 'candidate_email', 'job_title',
            'scheduled_date', 'mode', 'meeting_link', 'location',
            'notes', 'is_completed', 'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def get_candidate_name(self, obj):
        return obj.application.candidate.get_full_name() or obj.application.candidate.username

    def get_candidate_email(self, obj):
        return obj.application.candidate.email

    def get_job_title(self, obj):
        return obj.application.job.title

    def validate(self, data):
        mode = data.get('mode')
        meeting_link = data.get('meeting_link')
        location = data.get('location')

        if mode == 'online' and not meeting_link:
            raise serializers.ValidationError(
                {'meeting_link': 'A meeting link is required for online interviews.'}
            )
        if mode == 'in_person' and not location:
            raise serializers.ValidationError(
                {'location': 'A location address is required for in-person interviews.'}
            )
        return data
