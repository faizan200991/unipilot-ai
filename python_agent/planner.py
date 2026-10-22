"""
UniPilot AI - Deterministic Study Planning Engine
Distributes workload into manageable study sessions within student-specified daily limits.
Ensures no sessions are scheduled after a task's deadline.
Accurately detects and explains overloaded or infeasible schedules.
"""
from datetime import datetime, date, timedelta, timezone
from typing import List, Optional
import math
from .models import Task, StudySession, ScheduleResponse


def generate_study_plan(
    tasks: List[Task],
    daily_available_hours: float = 3.5,
    start_date_str: Optional[str] = None
) -> ScheduleResponse:
    """
    Schedules pending tasks across a 7-day rolling window.
    
    Invariants:
    1. Daily scheduled hours <= daily_available_hours.
    2. Session date must be before or on task deadline.
    3. Large tasks (>2h) are partitioned into 1.5-2.0 hour chunks with progressive titles.
    4. Completed tasks are excluded.
    5. Feasibility is accurately determined: never claims a schedule is feasible if workload exceeds capacity.
    """
    pending = [t for t in tasks if getattr(t, "status", "pending") != "completed" and getattr(t, "estimated_hours", 0) > 0]
    
    # Separate tasks with deadlines vs tasks with unspecified deadlines
    def parse_deadline(task) -> Optional[datetime]:
        dl = getattr(task, "deadline", None)
        if dl is None:
            return None
        if isinstance(dl, str):
            try:
                # Remove Z or parse isoformat
                return datetime.fromisoformat(dl.replace("Z", "+00:00"))
            except ValueError:
                return None
        return dl

    # Sort tasks: tasks with deadlines sorted earliest first, then unspecified deadlines
    def sort_key(task):
        dl = parse_deadline(task)
        if dl is not None:
            return (0, dl.timestamp())
        return (1, 9999999999)

    pending_sorted = sorted(pending, key=sort_key)

    if start_date_str:
        try:
            base_date = datetime.strptime(start_date_str, "%Y-%m-%d").date()
        except ValueError:
            base_date = datetime.now(timezone.utc).date()
    else:
        base_date = datetime.now(timezone.utc).date()

    # Initialize 7 planning days
    days = []
    for i in range(7):
        day_date = base_date + timedelta(days=i)
        days.append({
            "date": day_date,
            "date_str": day_date.strftime("%Y-%m-%d"),
            "remaining_hours": float(daily_available_hours),
            "sessions": []
        })

    scheduled_sessions: List[StudySession] = []
    unscheduled_workload: float = 0.0
    bottleneck_tasks: List[str] = []

    for task in pending_sorted:
        task_dl = parse_deadline(task)
        task_deadline_date = task_dl.date() if task_dl else None
        
        hours_to_schedule = getattr(task, "estimated_hours", 2.0)
        task_id = getattr(task, "id", "task")
        task_title = getattr(task, "title", "Assignment")
        task_subject = getattr(task, "subject", "GEN101")
        
        total_chunks = max(1, math.ceil(hours_to_schedule / 2.0))
        chunk_num = 1

        for day in days:
            if hours_to_schedule <= 0:
                break
            
            # Constraint 1: Never schedule after the deadline date!
            if task_deadline_date and day["date"] > task_deadline_date:
                continue

            # Constraint 2: Only schedule if day has at least 0.5h available
            if day["remaining_hours"] >= 0.5:
                # Cap session duration at 2.0 hours max per block
                session_duration = min(2.0, hours_to_schedule, day["remaining_hours"])
                session_duration = round(session_duration, 1)

                if session_duration >= 0.5:
                    if total_chunks > 1:
                        session_title = f"Block {chunk_num}/{total_chunks}: {task_title}"
                    else:
                        session_title = f"Focused Study: {task_title}"

                    session_obj = StudySession(
                        id=f"sess-{task_id}-{day['date_str']}-{chunk_num}",
                        task_id=task_id,
                        task_title=task_title,
                        subject=task_subject,
                        session_date=day["date_str"],
                        duration_hours=session_duration,
                        session_title=session_title,
                        is_completed=False,
                        order_index=len(scheduled_sessions)
                    )

                    scheduled_sessions.append(session_obj)
                    day["remaining_hours"] = round(day["remaining_hours"] - session_duration, 2)
                    hours_to_schedule = round(hours_to_schedule - session_duration, 2)
                    chunk_num += 1

        if hours_to_schedule > 0:
            unscheduled_workload += hours_to_schedule
            bottleneck_tasks.append(f"{task_subject}: {task_title} ({hours_to_schedule}h unscheduled)")

    # Formulate feasibility and explanation
    is_feasible = unscheduled_workload == 0.0
    if is_feasible:
        explanation = (
            f"All {len(scheduled_sessions)} study sessions fit comfortably within your "
            f"{daily_available_hours}h daily budget across the next 7 days without deadline conflicts."
        )
    else:
        task_summary = ", ".join(bottleneck_tasks[:2])
        explanation = (
            f"Schedule overload: {round(unscheduled_workload, 1)}h of workload could not fit within your "
            f"{daily_available_hours}h/day limit before submission deadlines ({task_summary}). "
            f"Consider temporarily increasing daily study hours or negotiating an extension."
        )

    return ScheduleResponse(
        sessions=scheduled_sessions,
        total_planned_sessions=len(scheduled_sessions),
        daily_hours_limit=daily_available_hours,
        unscheduled_workload_hours=round(unscheduled_workload, 1),
        is_feasible=is_feasible,
        explanation=explanation
    )
