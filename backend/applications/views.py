from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from authentication.permissions import IsEmployer, IsCandidate
from .models import Application
from .serializers import ApplicationSerializer, ApplicationStatusSerializer
from notifications.tasks import send_status_update_email


class ApplicationViewSet(viewsets.ModelViewSet):
    serializer_class = ApplicationSerializer
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    http_method_names = ['get', 'post', 'patch', 'delete', 'head', 'options']

    def get_permissions(self):
        if self.action == 'create':
            return [IsCandidate()]
        if self.action == 'update_status':
            return [IsEmployer()]
        return [IsAuthenticated()]

    def get_queryset(self):
        user = self.request.user
        qs = Application.objects.select_related('job', 'candidate', 'job__employer')

        if user.role == 'candidate':
            return qs.filter(candidate=user)
        elif user.role == 'employer':
            return qs.filter(job__employer=user)
        # Admin sees everything
        return qs.all()

    def perform_create(self, serializer):
        serializer.save(candidate=self.request.user)

    @action(detail=True, methods=['patch'], url_path='update_status', permission_classes=[IsEmployer])
    def update_status(self, request, pk=None):
        application = self.get_object()

        # Make sure employer owns the job this application belongs to
        if application.job.employer != request.user:
            return Response(
                {'detail': 'You can only manage applications for your own jobs.'},
                status=status.HTTP_403_FORBIDDEN,
            )

        serializer = ApplicationStatusSerializer(application, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()

        # Trigger email notification
        send_status_update_email.delay(application.id)

        return Response(
            {'message': 'Application status updated.', 'status': application.status},
            status=status.HTTP_200_OK,
        )

    @action(detail=False, methods=['get'], url_path='statistics')
    def statistics(self, request):
        user = request.user

        if user.role == 'candidate':
            apps = Application.objects.filter(candidate=user)
            data = {
                'total': apps.count(),
                'applied': apps.filter(status='applied').count(),
                'shortlisted': apps.filter(status='shortlisted').count(),
                'interview_scheduled': apps.filter(status='interview_scheduled').count(),
                'selected': apps.filter(status='selected').count(),
                'rejected': apps.filter(status='rejected').count(),
            }
        elif user.role == 'employer':
            apps = Application.objects.filter(job__employer=user)
            data = {
                'total': apps.count(),
                'applied': apps.filter(status='applied').count(),
                'shortlisted': apps.filter(status='shortlisted').count(),
                'interview_scheduled': apps.filter(status='interview_scheduled').count(),
                'selected': apps.filter(status='selected').count(),
                'rejected': apps.filter(status='rejected').count(),
            }
        else:
            apps = Application.objects.all()
            data = {'total': apps.count()}

        return Response(data)
