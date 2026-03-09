from django.utils import timezone
from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from authentication.permissions import IsEmployer
from .models import Interview
from .serializers import InterviewSerializer
from notifications.tasks import send_interview_notification


class InterviewViewSet(viewsets.ModelViewSet):
    serializer_class = InterviewSerializer

    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            return [IsEmployer()]
        return [IsAuthenticated()]

    def get_queryset(self):
        user = self.request.user
        qs = Interview.objects.select_related(
            'application', 'application__candidate', 'application__job'
        )

        if user.role == 'candidate':
            return qs.filter(application__candidate=user)
        elif user.role == 'employer':
            return qs.filter(application__job__employer=user)
        return qs.all()

    def perform_create(self, serializer):
        application = serializer.validated_data.get('application')
        # Make sure the employer owns the job this application belongs to
        if application.job.employer != self.request.user:
            raise PermissionDenied('You can only schedule interviews for your own job applications.')
        interview = serializer.save()
        
        # Trigger email notification
        send_interview_notification.delay(interview.id)

    def perform_update(self, serializer):
        interview = self.get_object()
        if interview.application.job.employer != self.request.user:
            raise PermissionDenied('You can only update interviews for your own jobs.')
        serializer.save()

    def perform_destroy(self, instance):
        if instance.application.job.employer != self.request.user:
            raise PermissionDenied('You can only delete interviews for your own jobs.')
        instance.delete()

    @action(detail=False, methods=['get'], url_path='upcoming')
    def upcoming(self, request):
        now = timezone.now()
        qs = self.get_queryset().filter(scheduled_date__gte=now, is_completed=False)
        page = self.paginate_queryset(qs)
        if page is not None:
            return self.get_paginated_response(self.get_serializer(page, many=True).data)
        return Response(self.get_serializer(qs, many=True).data)
