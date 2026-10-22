"""
UniPilot AI - Deterministic Task Prioritization Engine
Calculates task urgency and priority scores using transparent, auditable rules.
"""
from datetime import datetime, timezone
from typing import Optional
from .models import PrioritizationResult


def evaluate_task_priority(
    deadline: datetime,
    estimated_hours: float = 2.0,
    reference_time: Optional[datetime] = None
) -> PrioritizationResult:
    """
    Evaluates priority deterministically.
    
    Rules:
    - Overdue (< 0 hrs remaining): High priority, score 100.
    - Urgent: Due within 72 hrs (3 days) OR (workload >= 8 hrs and due within 120 hrs): High priority, score 85.
    - Approaching: Due within 168 hrs (7 days): Medium priority, score 55.
    - Future: Due in > 168 hrs: Low priority, score 25.
    """
    if reference_time is None:
        reference_time = datetime.now(timezone.utc)
    
    # Ensure deadline is timezone-aware for clean comparison
    if deadline.tzinfo is None:
        deadline = deadline.replace(tzinfo=timezone.utc)
    if reference_time.tzinfo is None:
        reference_time = reference_time.replace(tzinfo=timezone.utc)

    diff_seconds = (deadline - reference_time).total_seconds()
    diff_hours = diff_seconds / 3600.0

    if diff_hours < 0:
        return PrioritizationResult(
            priority="High",
            score=100.0,
            hours_until_deadline=round(diff_hours, 1),
            reason="Deadline has passed. Immediate triage or extension request recommended."
        )

    if diff_hours <= 72.0 or (estimated_hours >= 8.0 and diff_hours <= 120.0):
        return PrioritizationResult(
            priority="High",
            score=85.0,
            hours_until_deadline=round(diff_hours, 1),
            reason=f"Due in {int(diff_hours)} hours with {estimated_hours}h estimated effort. Primary focus required."
        )

    if diff_hours <= 168.0:
        return PrioritizationResult(
            priority="Medium",
            score=55.0,
            hours_until_deadline=round(diff_hours, 1),
            reason=f"Due in {int(diff_hours / 24)} days. Allocate regular study sessions throughout this week."
        )

    return PrioritizationResult(
        priority="Low",
        score=25.0,
        hours_until_deadline=round(diff_hours, 1),
        reason=f"Due in {int(diff_hours / 24)} days. Monitor and queue for future study blocks."
    )
