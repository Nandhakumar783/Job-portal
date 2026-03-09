from django.contrib import admin
from .models import Interview


@admin.register(Interview)
class InterviewAdmin(admin.ModelAdmin):
    list_display = ['application', 'scheduled_date', 'mode', 'is_completed']
    list_filter = ['mode', 'is_completed']
    search_fields = ['application__candidate__username', 'application__job__title']
    date_hierarchy = 'scheduled_date'
    ordering = ['scheduled_date']
