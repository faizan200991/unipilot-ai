"""
UniPilot AI - Data Models
Defines strong schemas for tasks, scheduling, document extraction, notifications, and AI chat.
Supports Pydantic v2 when installed, with seamless dataclass fallback for environments without Pydantic.
"""
from datetime import datetime
from typing import List, Optional, Literal, Dict, Any

try:
    from pydantic import BaseModel, Field

    class TaskBase(BaseModel):
        title: str = Field(..., min_length=1, max_length=200, description="Assignment or task title")
        subject: str = Field(..., min_length=1, max_length=50, description="Course code or subject name, e.g. CS201")
        deadline: Optional[datetime] = Field(default=None, description="Submission deadline timestamp (null if unstated)")
        estimated_hours: float = Field(default=2.0, ge=0.25, le=120.0, description="Estimated completion effort in hours")
        task_type: Literal["assignment", "exam", "project", "reading", "other"] = Field(
            default="assignment", description="Academic task classification"
        )
        priority: Literal["High", "Medium", "Low"] = Field(default="Medium", description="Assigned priority tier")
        status: Literal["pending", "completed"] = Field(default="pending", description="Completion status")
        notes: Optional[str] = Field(default="", max_length=2000, description="Optional assignment notes or rubric instructions")
        source_document_id: Optional[str] = Field(default=None, description="Reference to source course document if extracted")

    class TaskCreate(TaskBase):
        pass

    class TaskUpdate(BaseModel):
        title: Optional[str] = Field(default=None, min_length=1, max_length=200)
        subject: Optional[str] = Field(default=None, min_length=1, max_length=50)
        deadline: Optional[datetime] = None
        estimated_hours: Optional[float] = Field(default=None, ge=0.25, le=120.0)
        task_type: Optional[Literal["assignment", "exam", "project", "reading", "other"]] = None
        priority: Optional[Literal["High", "Medium", "Low"]] = None
        status: Optional[Literal["pending", "completed"]] = None
        notes: Optional[str] = Field(default=None, max_length=2000)
        source_document_id: Optional[str] = None

    class Task(TaskBase):
        id: str
        user_id: Optional[str] = None
        created_at: datetime
        updated_at: datetime

    class TaskListResponse(BaseModel):
        tasks: List[Task]
        total: int
        limit: int
        offset: int

    class PrioritizationResult(BaseModel):
        priority: Literal["High", "Medium", "Low"]
        score: float = Field(..., ge=0, le=100)
        reason: str
        hours_until_deadline: float

    class StudySession(BaseModel):
        id: str
        task_id: str
        task_title: str
        subject: str
        session_date: str  # YYYY-MM-DD
        duration_hours: float
        session_title: str
        is_completed: bool = False
        order_index: int = 0
        user_id: Optional[str] = None

    class ScheduleRequest(BaseModel):
        tasks: List[Task]
        daily_available_hours: float = Field(default=3.5, ge=0.5, le=14.0)
        start_date: Optional[str] = None  # YYYY-MM-DD

    class ScheduleResponse(BaseModel):
        sessions: List[StudySession]
        total_planned_sessions: int
        daily_hours_limit: float
        unscheduled_workload_hours: float = 0.0
        is_feasible: bool = True
        explanation: str = "Schedule successfully balanced within daily available study hours."

    class StudySessionConfirmRequest(BaseModel):
        sessions: List[StudySession]

    class StudySessionConfirmResponse(BaseModel):
        success: bool = True
        confirmed_count: int
        sessions: List[StudySession]

    class DocumentExtractionInput(BaseModel):
        document_text: str = Field(..., min_length=10, max_length=50000)
        file_name: Optional[str] = None

    class DocumentExtractionResult(BaseModel):
        course_code: str
        course_name: str
        assignment_title: str
        due_date: Optional[str] = None  # ISO format string or None
        estimated_workload_hours: Optional[float] = None
        task_type: Literal["assignment", "exam", "project", "reading", "other"] = "assignment"
        exam_dates: List[str] = []
        confidence: Literal["high", "medium", "uncertain"]
        extraction_notes: str
        requires_student_review: bool = True
        is_scanned_pdf: bool = False

    class DeadlineAlert(BaseModel):
        id: Optional[str] = None
        task_id: str
        task_title: str
        subject: str
        deadline: Optional[str] = None
        severity: Literal["overdue", "critical_24h", "warning_48h", "upcoming_7d"]
        hours_left: float
        recommended_action: str
        dispatched_at: Optional[str] = None
        is_read: bool = False

    class NotificationCheckRequest(BaseModel):
        tasks: Optional[List[Task]] = None

    class NotificationCheckResponse(BaseModel):
        checked_at: str
        total_tasks_checked: int
        new_alerts_created: int
        active_alerts: List[DeadlineAlert]
        n8n_status: str = "ready"

    class ChatRequest(BaseModel):
        message: str = Field(..., min_length=1, max_length=2000)
        context: Optional[Dict[str, Any]] = None

    class ChatResponse(BaseModel):
        reply: str
        suggested_action: Optional[Dict[str, Any]] = None
        model: str = "gemini-2.5-flash"
        is_demo: bool = False

except ImportError:
    # Standard library fallback when pydantic is not yet installed in local environment
    from dataclasses import dataclass, field

    @dataclass
    class Task:
        id: str
        title: str
        subject: str
        deadline: Optional[datetime] = None
        estimated_hours: float = 2.0
        task_type: str = "assignment"
        priority: str = "Medium"
        status: str = "pending"
        notes: str = ""
        source_document_id: Optional[str] = None
        created_at: Optional[datetime] = None
        updated_at: Optional[datetime] = None
        user_id: Optional[str] = None

    @dataclass
    class TaskCreate:
        title: str
        subject: str
        deadline: Optional[datetime] = None
        estimated_hours: float = 2.0
        task_type: str = "assignment"
        priority: str = "Medium"
        status: str = "pending"
        notes: str = ""
        source_document_id: Optional[str] = None

    @dataclass
    class TaskUpdate:
        title: Optional[str] = None
        subject: Optional[str] = None
        deadline: Optional[datetime] = None
        estimated_hours: Optional[float] = None
        task_type: Optional[str] = None
        priority: Optional[str] = None
        status: Optional[str] = None
        notes: Optional[str] = None
        source_document_id: Optional[str] = None

    @dataclass
    class TaskListResponse:
        tasks: List[Task]
        total: int
        limit: int
        offset: int

    @dataclass
    class PrioritizationResult:
        priority: str
        score: float
        reason: str
        hours_until_deadline: float

    @dataclass
    class StudySession:
        id: str
        task_id: str
        task_title: str
        subject: str
        session_date: str
        duration_hours: float
        session_title: str
        is_completed: bool = False
        order_index: int = 0
        user_id: Optional[str] = None

    @dataclass
    class ScheduleRequest:
        tasks: List[Task]
        daily_available_hours: float = 3.5
        start_date: Optional[str] = None

    @dataclass
    class ScheduleResponse:
        sessions: List[StudySession]
        total_planned_sessions: int
        daily_hours_limit: float
        unscheduled_workload_hours: float = 0.0
        is_feasible: bool = True
        explanation: str = "Schedule successfully balanced within daily available study hours."

    @dataclass
    class StudySessionConfirmRequest:
        sessions: List[StudySession]

    @dataclass
    class StudySessionConfirmResponse:
        success: bool
        confirmed_count: int
        sessions: List[StudySession]

    @dataclass
    class DocumentExtractionInput:
        document_text: str
        file_name: Optional[str] = None

    @dataclass
    class DocumentExtractionResult:
        course_code: str
        course_name: str
        assignment_title: str
        due_date: Optional[str] = None
        estimated_workload_hours: Optional[float] = None
        task_type: str = "assignment"
        exam_dates: List[str] = field(default_factory=list)
        confidence: str = "medium"
        extraction_notes: str = ""
        requires_student_review: bool = True
        is_scanned_pdf: bool = False

    @dataclass
    class DeadlineAlert:
        task_id: str
        task_title: str
        subject: str
        deadline: Optional[str] = None
        severity: str = "upcoming_7d"
        hours_left: float = 0.0
        recommended_action: str = ""
        id: Optional[str] = None
        dispatched_at: Optional[str] = None
        is_read: bool = False

    @dataclass
    class NotificationCheckRequest:
        tasks: Optional[List[Task]] = None

    @dataclass
    class NotificationCheckResponse:
        checked_at: str
        total_tasks_checked: int
        new_alerts_created: int
        active_alerts: List[DeadlineAlert]
        n8n_status: str = "ready"

    @dataclass
    class ChatRequest:
        message: str
        context: Optional[Dict[str, Any]] = None

    @dataclass
    class ChatResponse:
        reply: str
        suggested_action: Optional[Dict[str, Any]] = None
        model: str = "gemini-2.5-flash"
        is_demo: bool = False
