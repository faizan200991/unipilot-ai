"""
UniPilot AI - Comprehensive Backend Test Suite
Tests:
1. Priority rule calculation (overdue, 72h threshold, workload thresholds)
2. Study planner constraints (never scheduling past deadline, respecting daily capacity, overload flagging)
3. Document extraction (anti-hallucination of missing dates, scanned document detection)
4. User data isolation (multi-tenant safety)
5. Notification deadline checks and 24h deduplication
"""
import os
import sys
import unittest
from datetime import datetime, timedelta, timezone

# Ensure workspace root is in python path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from python_agent.models import Task, TaskCreate, TaskUpdate, StudySession
from python_agent.prioritizer import evaluate_task_priority
from python_agent.planner import generate_study_plan
from python_agent.extractor import extract_and_validate_document
from python_agent.storage import db
from python_agent.notifications import evaluate_deadline_alerts


class TestUniPilotBackend(unittest.TestCase):

    def setUp(self):
        self.now = datetime(2026, 10, 18, 10, 0, 0, tzinfo=timezone.utc)
        self.user_a = "user-uuid-student-a"
        self.user_b = "user-uuid-student-b"
        # Clear storage
        db._tasks.clear()
        db._study_sessions.clear()
        db._alerts.clear()

    # -------------------------------------------------------------------------
    # 1. PRIORITY EVALUATION TESTS
    # -------------------------------------------------------------------------
    def test_priority_overdue(self):
        """Past deadline must be flagged as High priority with 100 score."""
        past_deadline = self.now - timedelta(hours=4)
        result = evaluate_task_priority(past_deadline, estimated_hours=2.0, reference_time=self.now)
        self.assertEqual(result.priority, "High")
        self.assertEqual(result.score, 100.0)
        self.assertTrue("passed" in result.reason.lower() or "overdue" in result.reason.lower())

    def test_priority_urgent_72h(self):
        """Due in 24 hours must be High priority."""
        deadline = self.now + timedelta(hours=24)
        result = evaluate_task_priority(deadline, estimated_hours=3.0, reference_time=self.now)
        self.assertEqual(result.priority, "High")
        self.assertEqual(result.score, 85.0)

    def test_priority_medium_7d(self):
        """Due in 5 days (120 hours) with moderate workload must be Medium priority."""
        deadline = self.now + timedelta(days=5)
        result = evaluate_task_priority(deadline, estimated_hours=4.0, reference_time=self.now)
        self.assertEqual(result.priority, "Medium")
        self.assertEqual(result.score, 55.0)

    def test_priority_heavy_workload_elevates(self):
        """Due in 4 days with heavy workload (>=8h) must elevate to High priority."""
        deadline = self.now + timedelta(days=4)
        result = evaluate_task_priority(deadline, estimated_hours=10.0, reference_time=self.now)
        self.assertEqual(result.priority, "High")

    def test_priority_low_far_future(self):
        """Due in 14 days must be Low priority."""
        deadline = self.now + timedelta(days=14)
        result = evaluate_task_priority(deadline, estimated_hours=2.0, reference_time=self.now)
        self.assertEqual(result.priority, "Low")
        self.assertEqual(result.score, 25.0)

    # -------------------------------------------------------------------------
    # 2. STUDY PLANNER TESTS
    # -------------------------------------------------------------------------
    def test_study_plan_no_sessions_after_deadline(self):
        """Ensure no sessions are scheduled after the task deadline."""
        task_deadline = self.now + timedelta(days=2)  # Due in 2 days
        task = Task(
            id="t1",
            title="OS Lab 2",
            subject="CS304",
            deadline=task_deadline,
            estimated_hours=4.0,
            priority="High",
            status="pending",
            created_at=self.now,
            updated_at=self.now
        )

        schedule_res = generate_study_plan([task], daily_available_hours=3.0, start_date_str="2026-10-18")
        
        deadline_date = task_deadline.date()
        for session in schedule_res.sessions:
            session_date = datetime.strptime(session.session_date, "%Y-%m-%d").date()
            self.assertLessEqual(session_date, deadline_date, "Session scheduled after task deadline!")

    def test_study_plan_deadline_day_is_inclusive(self):
        """Work may fill the deadline day exactly, but excess hours cannot spill into tomorrow."""
        task = Task(
            id="lab", title="Lab report", subject="BIO101", deadline=self.now,
            estimated_hours=2.0, priority="High", status="pending",
            created_at=self.now, updated_at=self.now
        )
        for capacity, remainder in [(2.0, 0.0), (1.5, 0.5)]:
            with self.subTest(capacity=capacity):
                plan = generate_study_plan([task], daily_available_hours=capacity, start_date_str="2026-10-18")
                self.assertEqual(
                    [(s.session_date, s.duration_hours) for s in plan.sessions],
                    [("2026-10-18", capacity)]
                )
                self.assertEqual(plan.unscheduled_workload_hours, remainder)
                self.assertEqual(plan.is_feasible, remainder == 0)

    def test_study_plan_zero_capacity(self):
        """With no study time, all pending work must remain visible as unscheduled."""
        task = Task(
            id="essay", title="Essay outline", subject="ENG101", deadline=self.now + timedelta(days=6),
            estimated_hours=2.5, priority="Medium", status="pending",
            created_at=self.now, updated_at=self.now
        )
        plan = generate_study_plan([task], daily_available_hours=0.0, start_date_str="2026-10-18")
        self.assertEqual(plan.sessions, [])
        self.assertEqual(plan.total_planned_sessions, 0)
        self.assertEqual(plan.unscheduled_workload_hours, task.estimated_hours)
        self.assertFalse(plan.is_feasible)

    def test_study_plan_respects_daily_limit(self):
        """Total scheduled hours on any day must not exceed daily available hours limit."""
        daily_limit = 3.0
        tasks = [
            Task(
                id=f"t{i}",
                title=f"Task {i}",
                subject="CS101",
                deadline=self.now + timedelta(days=5),
                estimated_hours=4.0,
                priority="Medium",
                status="pending",
                created_at=self.now,
                updated_at=self.now
            )
            for i in range(4)
        ]

        schedule_res = generate_study_plan(tasks, daily_available_hours=daily_limit, start_date_str="2026-10-18")
        
        day_totals = {}
        for session in schedule_res.sessions:
            day_totals[session.session_date] = day_totals.get(session.session_date, 0.0) + session.duration_hours

        for d_str, total in day_totals.items():
            self.assertLessEqual(round(total, 2), daily_limit + 0.01, f"Day {d_str} exceeded limit: {total} > {daily_limit}")

    def test_study_plan_flags_infeasible_overload(self):
        """When tasks require more time than available before deadlines, flag is_feasible=False."""
        short_deadline = self.now + timedelta(days=1)
        overloaded_task = Task(
            id="t_heavy",
            title="Massive Project",
            subject="CS400",
            deadline=short_deadline,
            estimated_hours=12.0,  # 12h needed before tomorrow, but daily capacity is only 3h!
            priority="High",
            status="pending",
            created_at=self.now,
            updated_at=self.now
        )

        schedule_res = generate_study_plan([overloaded_task], daily_available_hours=3.0, start_date_str="2026-10-18")
        self.assertFalse(schedule_res.is_feasible)
        self.assertGreater(schedule_res.unscheduled_workload_hours, 0.0)
        self.assertTrue("overload" in schedule_res.explanation.lower())

    # -------------------------------------------------------------------------
    # 3. DOCUMENT EXTRACTION & ANTI-HALLUCINATION TESTS
    # -------------------------------------------------------------------------
    def test_extractor_missing_date_not_invented(self):
        """Ensure parser does not invent a date when none exists in the text."""
        syllabus_text = """
        Course: CS 450 Advanced Algorithms
        Instructor: Dr. Sarah Lin
        Workload: 12 hours expected for the term project.
        Submissions must be via Canvas.
        """
        result = extract_and_validate_document(syllabus_text, "CS450_Brief.txt")
        self.assertIsNone(result.due_date, "Missing due date must be None, not fabricated!")
        self.assertEqual(result.confidence, "uncertain")
        self.assertEqual(result.estimated_workload_hours, 12.0)
        self.assertTrue(result.requires_student_review)

    def test_extractor_scanned_pdf_detection(self):
        """Scanned document with little to no selectable text is flagged properly."""
        scanned_empty_text = "Page 1   "
        result = extract_and_validate_document(scanned_empty_text, "scanned_syllabus.pdf", is_scanned=True)
        self.assertTrue(result.is_scanned_pdf)
        self.assertIsNone(result.due_date)
        self.assertTrue("scanned" in result.extraction_notes.lower())

    # -------------------------------------------------------------------------
    # 4. USER TENANT ISOLATION TESTS
    # -------------------------------------------------------------------------
    def test_user_task_isolation(self):
        """Users can only access their own tasks; user B cannot see user A's tasks."""
        task_in_a = TaskCreate(title="User A Assignment", subject="CS101", estimated_hours=2.0)
        created_a = db.create_task(self.user_a, task_in_a)

        task_in_b = TaskCreate(title="User B Assignment", subject="BIO200", estimated_hours=3.0)
        created_b = db.create_task(self.user_b, task_in_b)

        # User A list should only have A's task
        tasks_a, total_a = db.get_tasks(self.user_a)
        self.assertEqual(total_a, 1)
        self.assertEqual(tasks_a[0].id, created_a.id)

        # User B cannot get user A's task directly
        retrieved_cross = db.get_task(self.user_b, created_a.id)
        self.assertIsNone(retrieved_cross)

        # User B cannot update user A's task
        update_attempt = db.update_task(self.user_b, created_a.id, TaskUpdate(title="Hacked Title"))
        self.assertIsNone(update_attempt)

        # User B cannot delete user A's task
        delete_attempt = db.delete_task(self.user_b, created_a.id)
        self.assertFalse(delete_attempt)

    # -------------------------------------------------------------------------
    # 5. NOTIFICATION DEDUPLICATION TESTS
    # -------------------------------------------------------------------------
    def test_notification_deduplication(self):
        """Duplicate notifications for the same task and severity within 24 hours must be prevented."""
        urgent_deadline = self.now + timedelta(hours=10)
        task = Task(
            id="task-urgent-1",
            title="Database Quiz",
            subject="CS305",
            deadline=urgent_deadline,
            estimated_hours=2.0,
            user_id=self.user_a,
            created_at=self.now,
            updated_at=self.now
        )

        # First run: should generate critical_24h alert
        res1 = evaluate_deadline_alerts([task], user_id=self.user_a)
        self.assertEqual(res1.new_alerts_created, 1)
        self.assertEqual(len(res1.active_alerts), 1)

        # Immediate second run: should identify active alert but NOT duplicate the new alert creation
        res2 = evaluate_deadline_alerts([task], user_id=self.user_a)
        self.assertEqual(res2.new_alerts_created, 0, "Duplicate alert must not be created within 24 hours!")


if __name__ == '__main__':
    unittest.main()
