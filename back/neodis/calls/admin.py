from django.contrib import admin
from .models import CallLog

@admin.register(CallLog)
class CallLogAdmin(admin.ModelAdmin):
    list_display = ('call_id', 'initiator', 'call_type', 'status', 'started_at', 'ended_at', 'duration')
    list_filter = ('call_type', 'status')
    search_fields = ('call_id', 'initiator__username')
    readonly_fields = ('started_at', 'ended_at')