from django.contrib import admin
from .models import Application


@admin.register(Application)
class ApplicationAdmin(admin.ModelAdmin):
    list_display = ['candidate', 'job', 'status', 'application_date']
    list_filter = ['status']
    search_fields = ['candidate__username', 'candidate__email', 'job__title']
    ordering = ['-application_date']
    readonly_fields = ['application_date', 'updated_at']
