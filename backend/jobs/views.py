from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework.filters import SearchFilter, OrderingFilter
from django_filters.rest_framework import DjangoFilterBackend

from authentication.permissions import IsEmployer
from .models import Job
from .serializers import JobSerializer


class JobViewSet(viewsets.ModelViewSet):
    queryset = Job.objects.select_related('employer').filter(is_active=True)
    serializer_class = JobSerializer
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_fields = ['location', 'job_type']
    search_fields = ['title', 'description', 'skills']
    ordering_fields = ['created_at', 'salary_min', 'salary_max']

    def get_permissions(self):
        # Creating, updating, and deleting requires employer role
        if self.action in ['create', 'update', 'partial_update', 'destroy', 'my_jobs']:
            return [IsEmployer()]
        # Listing and retrieving are open to any authenticated user
        return [IsAuthenticated()]

    def perform_create(self, serializer):
        serializer.save(employer=self.request.user)

    def perform_update(self, serializer):
        job = self.get_object()
        if job.employer != self.request.user:
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied('You can only edit your own job postings.')
        serializer.save()

    def perform_destroy(self, instance):
        if instance.employer != self.request.user:
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied('You can only delete your own job postings.')
        instance.delete()

    @action(detail=False, methods=['get'], url_path='my_jobs')
    def my_jobs(self, request):
        jobs = Job.objects.filter(employer=request.user).select_related('employer')
        page = self.paginate_queryset(jobs)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        serializer = self.get_serializer(jobs, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['get'], url_path='applications', permission_classes=[IsEmployer])
    def applications(self, request, pk=None):
        job = self.get_object()
        if job.employer != request.user:
            return Response(
                {'detail': 'You can only view applications for your own jobs.'},
                status=status.HTTP_403_FORBIDDEN,
            )
        from applications.serializers import ApplicationSerializer
        apps = job.applications.select_related('candidate', 'job').all()
        page = self.paginate_queryset(apps)
        if page is not None:
            serializer = ApplicationSerializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        serializer = ApplicationSerializer(apps, many=True)
        return Response(serializer.data)
