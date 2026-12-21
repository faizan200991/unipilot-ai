"""
UniPilot AI - Storage & Supabase Database Client
Provides isolated data persistence with strict tenant ownership.
Supports live Supabase PostgreSQL queries and an in-memory thread-safe store for local/test use.
"""
import logging
import os
import uuid
from datetime import datetime, timezone, timedelta
from typing import List, Optional, Dict, Any

from .models import Task, TaskCreate, TaskUpdate, StudySession, DeadlineAlert

try:  # load .env when running locally (no-op if python-dotenv is missing)
    from dotenv import load_dotenv
    if os.getenv("ENV") != "test":
        load_dotenv()
except ImportError:  # pragma: no cover
    pass


class StorageError(Exception):
    """A storage problem that should be reported to the client as an HTTP error."""
    def __init__(self, message: str, status_code: int = 503):
        super().__init__(message)
        self.message = message
        self.status_code = status_code


def _is_uuid(value: Any) -> bool:
    try:
        uuid.UUID(str(value))
        return True
    except (ValueError, AttributeError, TypeError):
        return False


class DataStore:
    """
    In-memory isolated data store used when Supabase credentials are not supplied,
    or during automated unit tests. Enforces strict user isolation.
    """
    mode = "memory"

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

    def all_pending_tasks(self) -> List[Task]:
        return [self._dict_to_task(t) for t in self._tasks.values() if t.get("status") == "pending"]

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


class SupabaseStore:
    """
    Persists data in Supabase PostgreSQL. The backend verifies the user's token first and then
    filters EVERY query by user_id, so one student can never read another student's rows.
    Uses the service-role key, which must only ever live on the server (never in the frontend).
    """
    mode = "supabase"

    def __init__(self, client):
        self.client = client

    # -- helpers --------------------------------------------------------------
    def _uid(self, user_id: str) -> str:
        if not _is_uuid(user_id):
            raise StorageError(
                "Supabase storage needs a real Supabase user. The demo token can't be used while Supabase is connected.",
                403,
            )
        return str(user_id)

    def _run(self, query):
        try:
            return query.execute()
        except Exception as exc:  # network, constraint, permission, ...
            logging.getLogger("unipilot.storage").exception("Supabase request failed")
            raise StorageError("The database request failed. Nothing was saved; please try again.", 503) from exc

    @staticmethod
    def _iso(value):
        return value.isoformat() if isinstance(value, datetime) else value

    @staticmethod
    def _row_to_task(r: Dict[str, Any]) -> Task:
        return Task(
            id=r["id"], user_id=r.get("user_id"), title=r["title"], subject=r["subject"],
            deadline=r.get("deadline"), estimated_hours=float(r.get("estimated_hours") or 2.0),
            task_type=r.get("task_type", "assignment"), priority=r.get("priority", "Medium"),
            status=r.get("status", "pending"), notes=r.get("notes") or "",
            source_document_id=r.get("source_document_id"),
            created_at=r.get("created_at"), updated_at=r.get("updated_at"),
        )

    # -- tasks ----------------------------------------------------------------
    def get_tasks(self, user_id, limit=50, offset=0, status=None, subject=None, priority=None):
        uid = self._uid(user_id)
        q = self.client.table("tasks").select("*", count="exact").eq("user_id", uid)
        if status:
            q = q.eq("status", status)
        if subject:
            q = q.ilike("subject", subject)
        if priority:
            q = q.eq("priority", priority)
        res = self._run(q.order("status").order("deadline", nullsfirst=False).range(offset, offset + limit - 1))
        rows = res.data or []
        return [self._row_to_task(r) for r in rows], (res.count if res.count is not None else len(rows))

    def all_pending_tasks(self) -> List[Task]:
        res = self._run(self.client.table("tasks").select("*").eq("status", "pending").limit(1000))
        return [self._row_to_task(r) for r in (res.data or [])]

    def create_task(self, user_id, task_in):
        uid = self._uid(user_id)
        data = task_in.model_dump() if hasattr(task_in, "model_dump") else task_in.__dict__.copy()
        data["deadline"] = self._iso(data.get("deadline"))
        if data.get("source_document_id") and not _is_uuid(data["source_document_id"]):
            data["source_document_id"] = None
        data["user_id"] = uid
        res = self._run(self.client.table("tasks").insert(data))
        return self._row_to_task(res.data[0])

    def get_task(self, user_id, task_id):
        uid = self._uid(user_id)
        if not _is_uuid(task_id):
            return None
        res = self._run(self.client.table("tasks").select("*").eq("id", task_id).eq("user_id", uid).limit(1))
        return self._row_to_task(res.data[0]) if res.data else None

    def update_task(self, user_id, task_id, update_in):
        uid = self._uid(user_id)
        if not _is_uuid(task_id):
            return None
        if hasattr(update_in, "model_dump"):
            data = update_in.model_dump(exclude_unset=True)
        else:
            data = {k: v for k, v in update_in.__dict__.items() if v is not None}
        data = {k: self._iso(v) for k, v in data.items() if v is not None}
        if not data:
            return self.get_task(uid, task_id)
        res = self._run(self.client.table("tasks").update(data).eq("id", task_id).eq("user_id", uid))
        return self._row_to_task(res.data[0]) if res.data else None

    def delete_task(self, user_id, task_id):
        uid = self._uid(user_id)
        if not _is_uuid(task_id):
            return False
        res = self._run(self.client.table("tasks").delete().eq("id", task_id).eq("user_id", uid))
        return bool(res.data)

    # -- study sessions -------------------------------------------------------
    def save_study_sessions(self, user_id, sessions):
        uid = self._uid(user_id)
        rows, saved = [], []
        for s in sessions:
            d = s.model_dump() if hasattr(s, "model_dump") else s.__dict__.copy()
            if not _is_uuid(d.get("task_id")):
                raise StorageError("Study sessions must belong to saved tasks. Save the task first.", 400)
            row = {
                "id": str(uuid.uuid4()), "user_id": uid, "task_id": d["task_id"],
                "task_title": d.get("task_title", ""), "subject": d["subject"],
                "session_date": d["session_date"], "duration_hours": d["duration_hours"],
                "session_title": d["session_title"], "is_completed": d.get("is_completed", False),
                "order_index": d.get("order_index", 0),
            }
            rows.append(row)
        self._run(self.client.table("study_sessions").delete().eq("user_id", uid))
        if rows:
            self._run(self.client.table("study_sessions").insert(rows))
        return self.get_study_sessions(uid)

    def get_study_sessions(self, user_id):
        uid = self._uid(user_id)
        res = self._run(self.client.table("study_sessions").select("*").eq("user_id", uid)
                        .order("session_date").order("order_index"))
        return [
            StudySession(
                id=r["id"], task_id=r["task_id"], task_title=r.get("task_title", ""), subject=r["subject"],
                session_date=str(r["session_date"]), duration_hours=float(r["duration_hours"]),
                session_title=r["session_title"], is_completed=r.get("is_completed", False),
                order_index=r.get("order_index", 0), user_id=r.get("user_id"),
            )
            for r in (res.data or [])
        ]

    # -- alerts ---------------------------------------------------------------
    def has_recent_alert(self, user_id, task_id, severity, hours=24) -> bool:
        uid = self._uid(user_id)
        if not _is_uuid(task_id):
            return False
        since = (datetime.now(timezone.utc) - timedelta(hours=hours)).isoformat()
        res = self._run(self.client.table("deadline_alerts").select("id").eq("user_id", uid)
                        .eq("task_id", task_id).eq("alert_type", severity).gte("dispatched_at", since).limit(1))
        return bool(res.data)

    def _row_to_alert(self, r) -> DeadlineAlert:
        return DeadlineAlert(
            id=r["id"], task_id=r.get("task_id") or "", task_title=r.get("task_title", ""),
            subject=r.get("subject", ""), deadline=r.get("deadline"), severity=r["alert_type"],
            hours_left=float(r.get("hours_left") or 0), recommended_action=r.get("recommended_action") or r.get("message", ""),
            dispatched_at=r.get("dispatched_at"), is_read=r.get("is_read", False),
        )

    def save_alert(self, user_id, alert):
        uid = self._uid(user_id)
        row = {
            "user_id": uid, "task_id": alert.task_id if _is_uuid(alert.task_id) else None,
            "alert_type": alert.severity, "message": alert.recommended_action, "channel": "in_app",
            "task_title": alert.task_title, "subject": alert.subject, "deadline": self._iso(alert.deadline),
            "hours_left": alert.hours_left, "recommended_action": alert.recommended_action,
        }
        res = self._run(self.client.table("deadline_alerts").insert(row))
        return self._row_to_alert(res.data[0])

    def get_alerts(self, user_id, unread_only=False):
        uid = self._uid(user_id)
        q = self.client.table("deadline_alerts").select("*").eq("user_id", uid)
        if unread_only:
            q = q.eq("is_read", False)
        res = self._run(q.order("dispatched_at", desc=True))
        return [self._row_to_alert(r) for r in (res.data or [])]

    def mark_alert_read(self, user_id, alert_id) -> bool:
        uid = self._uid(user_id)
        if not _is_uuid(alert_id):
            return False
        res = self._run(self.client.table("deadline_alerts").update({"is_read": True})
                        .eq("id", alert_id).eq("user_id", uid))
        return bool(res.data)

    # kept for compatibility with code that converts raw dicts
    def _dict_to_task(self, d):
        return self._row_to_task(d)


def build_store():
    """Cloud storage is an explicit local experiment, never the default or used in tests."""
    if os.getenv("ENV") == "test" or os.getenv("UNIPILOT_ENABLE_EXPERIMENTAL_SUPABASE") != "1":
        return DataStore()
    url = os.getenv("SUPABASE_URL")
    key = os.getenv("SUPABASE_SERVICE_ROLE_KEY")
    if url and key:
        from supabase import create_client  # imported lazily so memory mode needs no network
        return SupabaseStore(create_client(url, key))
    return DataStore()


# Singleton datastore instance (Supabase if configured, otherwise in-memory)
db = build_store()
