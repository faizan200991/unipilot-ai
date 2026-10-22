"""
UniPilot AI - Notifications & Deadline Reminders
Monitors task deadlines, classifies alert severities, and enforces 24h deduplication.
Designed for execution via scheduled cron or local n8n Community Edition workflow.
"""
from datetime import datetime, timezone
from typing import List, Optional

from .models import Task, DeadlineAlert, NotificationCheckResponse
from .storage import db


def evaluate_deadline_alerts(
    tasks: List[Task],
    user_id: Optional[str] = None
) -> NotificationCheckResponse:
    """
    Evaluates upcoming deadlines against the current time.
    Prevents duplicate alerts for the same task and severity within a 24-hour window.
    """
    now = datetime.now(timezone.utc)
    new_alerts: List[DeadlineAlert] = []
    all_active_alerts: List[DeadlineAlert] = []

    for t in tasks:
        # Ignore completed tasks or tasks with no deadline
        if getattr(t, "status", "pending") == "completed":
            continue

        raw_dl = getattr(t, "deadline", None)
        if not raw_dl:
            continue

        if isinstance(raw_dl, str):
            try:
                deadline_dt = datetime.fromisoformat(raw_dl.replace("Z", "+00:00"))
            except ValueError:
                continue
        else:
            deadline_dt = raw_dl

        if deadline_dt.tzinfo is None:
            deadline_dt = deadline_dt.replace(tzinfo=timezone.utc)

        diff_hours = (deadline_dt - now).total_seconds() / 3600.0
        task_id = getattr(t, "id", "task")
        task_title = getattr(t, "title", "Assignment")
        task_subject = getattr(t, "subject", "GEN101")
        deadline_str = deadline_dt.isoformat()

        severity = None
        action = ""

        if diff_hours < 0:
            severity = "overdue"
            action = "Task is past due. Contact instructor or submit current progress immediately."
        elif diff_hours <= 24:
            severity = "critical_24h"
            action = "Due in under 24 hours. Reserve an immediate focus block today."
        elif diff_hours <= 48:
            severity = "warning_48h"
            action = "Due within 48 hours. Review grading rubric and finalize submission draft."
        elif diff_hours <= 168:
            severity = "upcoming_7d"
            action = "Due this week. Confirm it is scheduled into your daily study routine."

        if severity:
            alert = DeadlineAlert(
                task_id=task_id,
                task_title=task_title,
                subject=task_subject,
                deadline=deadline_str,
                severity=severity,
                hours_left=round(diff_hours, 1),
                recommended_action=action,
                dispatched_at=now.isoformat(),
                is_read=False
            )
            all_active_alerts.append(alert)

            # Deduplication: only persist new alert if not already sent recently
            uid = user_id or getattr(t, "user_id", "default_user")
            if uid and not db.has_recent_alert(uid, task_id, severity, hours=24):
                saved_alert = db.save_alert(uid, alert)
                new_alerts.append(saved_alert)

    return NotificationCheckResponse(
        checked_at=now.isoformat(),
        total_tasks_checked=len([t for t in tasks if getattr(t, "status", "pending") != "completed"]),
        new_alerts_created=len(new_alerts),
        active_alerts=all_active_alerts,
        n8n_status="dispatched" if new_alerts else "no_new_alerts_needed"
    )
