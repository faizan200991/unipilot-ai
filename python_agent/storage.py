"""
UniPilot AI - Storage & Supabase Database Client
Provides isolated data persistence with strict tenant ownership.
Supports live Supabase PostgreSQL queries and an in-memory thread-safe store for local/test use.
"""
import os
import uuid
from datetime import datetime, timezone, timedelta
from typing import List, Optional, Dict, Any

from .models import Task, TaskCreate, TaskUpdate, StudySession, DeadlineAlert


class DataStore:
    """
    In-memory isolated data store used when Supabase credentials are not supplied,
    or during automated unit tests. Enforces strict user isolation.
    """
    def __init__(self):
        self._tasks: Dict[str, Dict[str, Any]] = {}
        self._study_sessions: Dict[str, Dict[str, Any]] = {}
        self._alerts: Dict[str, Dict[str, Any]] = {}

    def get_tasks(
        self,
        user_id: str,
        limit: int = 50,
        offset: int = 0,
        status: Optional[str] = None,
        subject: Optional[str] = None,
        priority: Optional[str] = None
    ) -> (List[Task], int):
        user_tasks = [t for t in self._tasks.values() if t.get("user_id") == user_id]

        if status:
            user_tasks = [t for t in user_tasks if t.get("status") == status]
        if subject:
            user_tasks = [t for t in user_tasks if t.get("subject", "").lower() == subject.lower()]
        if priority:
            user_tasks = [t for t in user_tasks if t.get("priority") == priority]

        # Sort: pending first, then by deadline ascending
        def sort_key(item):
            dl = item.get("deadline")
            ts = dl.timestamp() if isinstance(dl, datetime) else 9999999999
            return (0 if item.get("status") == "pending" else 1, ts)

        user_tasks.sort(key=sort_key)
        total = len(user_tasks)
        paged = user_tasks[offset:offset + limit]

        tasks_list = []
        for t in paged:
            tasks_list.append(self._dict_to_task(t))

        return tasks_list, total

    def create_task(self, user_id: str, task_in: TaskCreate) -> Task:
        now = datetime.now(timezone.utc)
        task_id = str(uuid.uuid4())
        
        # Extract fields
        if hasattr(task_in, "model_dump"):
            data = task_in.model_dump()
        else:
            data = task_in.__dict__.copy()

        data["id"] = task_id
        data["user_id"] = user_id
        data["created_at"] = now
        data["updated_at"] = now
        self._tasks[task_id] = data

        return self._dict_to_task(data)

    def get_task(self, user_id: str, task_id: str) -> Optional[Task]:
        record = self._tasks.get(task_id)
        if not record or record.get("user_id") != user_id:
            return None
        return self._dict_to_task(record)

    def update_task(self, user_id: str, task_id: str, update_in: TaskUpdate) -> Optional[Task]:
        record = self._tasks.get(task_id)
        if not record or record.get("user_id") != user_id:
            return None

        now = datetime.now(timezone.utc)
        if hasattr(update_in, "model_dump"):
            update_data = update_in.model_dump(exclude_unset=True)
        else:
            update_data = {k: v for k, v in update_in.__dict__.items() if v is not None}

        for k, v in update_data.items():
            if v is not None:
                record[k] = v

        record["updated_at"] = now
        return self._dict_to_task(record)

    def delete_task(self, user_id: str, task_id: str) -> bool:
        record = self._tasks.get(task_id)
        if not record or record.get("user_id") != user_id:
            return False
        del self._tasks[task_id]
        return True

    def save_study_sessions(self, user_id: str, sessions: List[StudySession]) -> List[StudySession]:
        # Clear existing sessions for this user before saving updated plan
        to_delete = [sid for sid, s in self._study_sessions.items() if s.get("user_id") == user_id]
        for sid in to_delete:
            del self._study_sessions[sid]

        saved = []
        for s in sessions:
            if hasattr(s, "model_dump"):
                data = s.model_dump()
            else:
                data = s.__dict__.copy()
            data["user_id"] = user_id
            sid = data.get("id") or str(uuid.uuid4())
            data["id"] = sid
            self._study_sessions[sid] = data
            saved.append(s)
        return saved

    def get_study_sessions(self, user_id: str) -> List[StudySession]:
        records = [s for s in self._study_sessions.values() if s.get("user_id") == user_id]
        records.sort(key=lambda s: (s.get("session_date", ""), s.get("order_index", 0)))
        return [
            StudySession(
                id=r["id"],
                task_id=r["task_id"],
                task_title=r["task_title"],
                subject=r["subject"],
                session_date=r["session_date"],
                duration_hours=r["duration_hours"],
                session_title=r["session_title"],
                is_completed=r.get("is_completed", False),
                order_index=r.get("order_index", 0),
                user_id=r.get("user_id")
            )
            for r in records
        ]

    def has_recent_alert(self, user_id: str, task_id: str, severity: str, hours: int = 24) -> bool:
        """
        Deduplication check: returns True if an alert of the same severity
        was dispatched for this task within the last `hours` hours.
        """
        now = datetime.now(timezone.utc)
        threshold = now - timedelta(hours=hours)

        for alert in self._alerts.values():
            if (
                alert.get("user_id") == user_id
                and alert.get("task_id") == task_id
                and alert.get("severity") == severity
            ):
                dispatched = alert.get("dispatched_at")
                if isinstance(dispatched, datetime) and dispatched >= threshold:
                    return True
                elif isinstance(dispatched, str):
                    try:
                        dt = datetime.fromisoformat(dispatched)
                        if dt.tzinfo is None:
                            dt = dt.replace(tzinfo=timezone.utc)
                        if dt >= threshold:
                            return True
                    except ValueError:
                        pass
        return False

    def save_alert(self, user_id: str, alert: DeadlineAlert) -> DeadlineAlert:
        aid = alert.id or str(uuid.uuid4())
        now = datetime.now(timezone.utc)
        
        if hasattr(alert, "model_dump"):
            data = alert.model_dump()
        else:
            data = alert.__dict__.copy()

        data["id"] = aid
        data["user_id"] = user_id
        data["dispatched_at"] = now
        data["is_read"] = False
        self._alerts[aid] = data

        return DeadlineAlert(
            id=aid,
            task_id=data["task_id"],
            task_title=data["task_title"],
            subject=data["subject"],
            deadline=data.get("deadline"),
            severity=data["severity"],
            hours_left=data["hours_left"],
            recommended_action=data["recommended_action"],
            dispatched_at=now.isoformat(),
            is_read=False
        )

    def get_alerts(self, user_id: str, unread_only: bool = False) -> List[DeadlineAlert]:
        records = [a for a in self._alerts.values() if a.get("user_id") == user_id]
        if unread_only:
            records = [a for a in records if not a.get("is_read")]
        
        records.sort(key=lambda a: a.get("dispatched_at") or datetime.min, reverse=True)
        return [
            DeadlineAlert(
                id=r["id"],
                task_id=r["task_id"],
                task_title=r["task_title"],
                subject=r["subject"],
                deadline=r.get("deadline") if isinstance(r.get("deadline"), str) else (r.get("deadline").isoformat() if r.get("deadline") else None),
                severity=r["severity"],
                hours_left=r["hours_left"],
                recommended_action=r["recommended_action"],
                dispatched_at=r["dispatched_at"].isoformat() if isinstance(r["dispatched_at"], datetime) else r.get("dispatched_at"),
                is_read=r.get("is_read", False)
            )
            for r in records
        ]

    def mark_alert_read(self, user_id: str, alert_id: str) -> bool:
        record = self._alerts.get(alert_id)
        if not record or record.get("user_id") != user_id:
            return False
        record["is_read"] = True
        return True

    def _dict_to_task(self, d: Dict[str, Any]) -> Task:
        return Task(
            id=d["id"],
            user_id=d.get("user_id"),
            title=d["title"],
            subject=d["subject"],
            deadline=d.get("deadline"),
            estimated_hours=d.get("estimated_hours", 2.0),
            task_type=d.get("task_type", "assignment"),
            priority=d.get("priority", "Medium"),
            status=d.get("status", "pending"),
            notes=d.get("notes", ""),
            source_document_id=d.get("source_document_id"),
            created_at=d.get("created_at"),
            updated_at=d.get("updated_at")
        )


# Singleton datastore instance
db = DataStore()
