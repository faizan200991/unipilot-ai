"""Tests for SupabaseStore using a fake in-memory Supabase client (no network needed)."""
import unittest
import uuid
from datetime import datetime, timezone

from .models import TaskCreate, TaskUpdate, StudySession, DeadlineAlert
from .storage import SupabaseStore, StorageError


class _Res:
    def __init__(self, data, count=None):
        self.data, self.count = data, count


class _Query:
    def __init__(self, db, name):
        self.db, self.name = db, name
        self.mode, self.payload = "select", None
        self.filters, self.orders, self.rng, self.lim = [], [], None, None

    def select(self, cols="*", count=None): self.mode = "select"; return self
    def insert(self, data): self.mode, self.payload = "insert", data; return self
    def update(self, data): self.mode, self.payload = "update", data; return self
    def delete(self): self.mode = "delete"; return self
    def eq(self, k, v): self.filters.append(lambda r: r.get(k) == v); return self
    def gte(self, k, v): self.filters.append(lambda r: (r.get(k) or "") >= v); return self
    def ilike(self, k, v): self.filters.append(lambda r: str(r.get(k, "")).lower() == v.lower()); return self
    def order(self, col, desc=False, nullsfirst=None): self.orders.append((col, desc)); return self
    def range(self, a, b): self.rng = (a, b); return self
    def limit(self, n): self.lim = n; return self

    def execute(self):
        if self.db.fail:
            raise RuntimeError("boom")
        rows = self.db.tables.setdefault(self.name, [])
        match = [r for r in rows if all(f(r) for f in self.filters)]
        now = datetime.now(timezone.utc).isoformat()
        if self.mode == "insert":
            items = self.payload if isinstance(self.payload, list) else [self.payload]
            out = []
            for it in items:
                row = {"id": str(uuid.uuid4()), "created_at": now, "updated_at": now,
                       "dispatched_at": now, "is_read": False, **it}
                row.setdefault("status", "pending"); row.setdefault("priority", "Medium")
                rows.append(row); out.append(dict(row))
            return _Res(out)
        if self.mode == "update":
            for r in match: r.update(self.payload)
            return _Res([dict(r) for r in match])
        if self.mode == "delete":
            for r in match: rows.remove(r)
            return _Res([dict(r) for r in match])
        for col, desc in reversed(self.orders):
            match.sort(key=lambda r: (r.get(col) is None, r.get(col) or ""), reverse=desc)
        total = len(match)
        if self.rng: match = match[self.rng[0]:self.rng[1] + 1]
        if self.lim: match = match[:self.lim]
        return _Res([dict(r) for r in match], total)


class FakeClient:
    def __init__(self): self.tables, self.fail = {}, False
    def table(self, name): return _Query(self, name)


def _task(title="Essay"):
    return TaskCreate(title=title, subject="CS101", deadline=datetime(2026, 11, 1, tzinfo=timezone.utc))


class SupabaseStoreTests(unittest.TestCase):
    def setUp(self):
        self.client = FakeClient()
        self.db = SupabaseStore(self.client)
        self.a, self.b = str(uuid.uuid4()), str(uuid.uuid4())

    def test_task_crud_roundtrip(self):
        t = self.db.create_task(self.a, _task())
        self.assertEqual(self.db.get_task(self.a, t.id).title, "Essay")
        self.db.update_task(self.a, t.id, TaskUpdate(status="completed"))
        self.assertEqual(self.db.get_task(self.a, t.id).status, "completed")
        self.assertTrue(self.db.delete_task(self.a, t.id))
        self.assertIsNone(self.db.get_task(self.a, t.id))

    def test_users_are_isolated(self):
        t = self.db.create_task(self.a, _task())
        self.assertIsNone(self.db.get_task(self.b, t.id))
        self.assertIsNone(self.db.update_task(self.b, t.id, TaskUpdate(status="completed")))
        self.assertFalse(self.db.delete_task(self.b, t.id))
        self.assertEqual(self.db.get_tasks(self.b)[1], 0)
        self.assertEqual(self.db.get_tasks(self.a)[1], 1)

    def test_demo_user_is_rejected(self):
        with self.assertRaises(StorageError) as ctx:
            self.db.create_task("demo-student-user-uuid", _task())
        self.assertEqual(ctx.exception.status_code, 403)

    def test_bad_task_id_is_not_found_not_a_crash(self):
        self.assertIsNone(self.db.get_task(self.a, "not-a-uuid"))
        self.assertFalse(self.db.delete_task(self.a, "not-a-uuid"))

    def test_sessions_replace_and_validate(self):
        t = self.db.create_task(self.a, _task())
        mk = lambda tid: StudySession(id="x", task_id=tid, task_title="Essay", subject="CS101",
                                      session_date="2026-10-25", duration_hours=1.5, session_title="Work")
        self.db.save_study_sessions(self.a, [mk(t.id), mk(t.id)])
        self.assertEqual(len(self.db.get_study_sessions(self.a)), 2)
        self.db.save_study_sessions(self.a, [mk(t.id)])
        self.assertEqual(len(self.db.get_study_sessions(self.a)), 1)
        with self.assertRaises(StorageError) as ctx:
            self.db.save_study_sessions(self.a, [mk("task-1")])
        self.assertEqual(ctx.exception.status_code, 400)

    def test_alert_dedup_and_read(self):
        t = self.db.create_task(self.a, _task())
        alert = DeadlineAlert(task_id=t.id, task_title="Essay", subject="CS101", deadline="2026-11-01T00:00:00+00:00",
                              severity="critical_24h", hours_left=10, recommended_action="Start now")
        self.assertFalse(self.db.has_recent_alert(self.a, t.id, "critical_24h"))
        saved = self.db.save_alert(self.a, alert)
        self.assertTrue(self.db.has_recent_alert(self.a, t.id, "critical_24h"))
        self.assertFalse(self.db.has_recent_alert(self.b, t.id, "critical_24h"))
        self.assertEqual(len(self.db.get_alerts(self.a, unread_only=True)), 1)
        self.assertFalse(self.db.mark_alert_read(self.b, saved.id))
        self.assertTrue(self.db.mark_alert_read(self.a, saved.id))
        self.assertEqual(len(self.db.get_alerts(self.a, unread_only=True)), 0)

    def test_database_failure_becomes_clear_error(self):
        self.client.fail = True
        with self.assertRaises(StorageError) as ctx:
            self.db.get_tasks(self.a)
        self.assertEqual(ctx.exception.status_code, 503)



class TokenVerificationTests(unittest.TestCase):
    """With Supabase connected, tokens must be verified by Supabase Auth, never trusted blindly."""
    ENV = {"SUPABASE_URL": "https://x.supabase.co", "SUPABASE_SERVICE_ROLE_KEY": "k"}

    def _verify(self, response=None, error=None):
        from unittest import mock
        from .auth import verify_supabase_token
        with mock.patch.dict("os.environ", self.ENV), mock.patch("httpx.get") as get:
            if error:
                get.side_effect = error
            else:
                get.return_value = response
            return verify_supabase_token("some.jwt.token")

    def test_valid_token_returns_user_from_supabase(self):
        from unittest import mock
        uid = str(uuid.uuid4())
        r = mock.Mock(status_code=200); r.json.return_value = {"id": uid, "email": "s@uni.edu", "role": "authenticated"}
        self.assertEqual(self._verify(r).user_id, uid)

    def test_forged_or_expired_token_is_rejected(self):
        from unittest import mock
        from .auth import HTTPException
        with self.assertRaises(HTTPException) as ctx:
            self._verify(mock.Mock(status_code=401))
        self.assertEqual(ctx.exception.status_code, 401)

    def test_unreachable_supabase_fails_closed(self):
        from .auth import HTTPException
        with self.assertRaises(HTTPException) as ctx:
            self._verify(error=ConnectionError("down"))
        self.assertEqual(ctx.exception.status_code, 503)


if __name__ == "__main__":
    unittest.main()
