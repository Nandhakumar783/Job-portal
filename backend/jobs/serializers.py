from rest_framework import serializers
from authentication.serializers import UserSerializer
from .models import Job


class JobSerializer(serializers.ModelSerializer):
    employer_details = UserSerializer(source='employer', read_only=True)
    skills_list = serializers.ReadOnlyField()
    application_count = serializers.ReadOnlyField()

    class Meta:
        model = Job
        fields = [
            'id', 'title', 'description', 'skills', 'skills_list',
            'location', 'job_type', 'salary_min', 'salary_max',
            'is_active', 'created_at', 'updated_at',
            'employer', 'employer_details', 'application_count',
        ]
        read_only_fields = ['id', 'employer', 'created_at', 'updated_at']

    def validate_skills(self, value):
        if not value.strip():
            raise serializers.ValidationError('Skills cannot be empty.')
        return value

    def validate(self, data):
        salary_min = data.get('salary_min')
        salary_max = data.get('salary_max')
        if salary_min and salary_max and salary_min > salary_max:
            raise serializers.ValidationError(
                {'salary_min': 'Minimum salary cannot exceed maximum salary.'}
            )
        return data
