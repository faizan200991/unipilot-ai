"""
UniPilot AI - FastAPI Academic Agent Microservice
Provides secure endpoints for task management, deterministic scheduling, document understanding via PyMuPDF/Gemini,
academic AI assistant chat, and deadline notification workflows.
"""
import os
from datetime import datetime, timezone
from typing import List, Optional

from fastapi import (
    FastAPI,
    HTTPException,
    Query,
    Depends,
    UploadFile,
    File,
    Header,
    status
)
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer

from .models import (
    Task,
    TaskCreate,
    TaskUpdate,
    TaskListResponse,
    ScheduleRequest,
    ScheduleResponse,
    StudySession,
    StudySessionConfirmRequest,
    StudySessionConfirmResponse,
    DocumentExtractionInput,
    DocumentExtractionResult,
    PrioritizationResult,
    DeadlineAlert,
    NotificationCheckRequest,
    NotificationCheckResponse,
    ChatRequest,
    ChatResponse
)
from .auth import get_current_user, verify_automation_secret, UserContext
from .storage import db, StorageError
from .prioritizer import evaluate_task_priority
from .planner import generate_study_plan
from .extractor import (
    extract_and_validate_document,
    extract_with_gemini,
    extract_text_from_pdf
)
from .assistant import generate_academic_response
from .notifications import evaluate_deadline_alerts

app = FastAPI(
    title="UniPilot AI Backend API",
    description="Production-minded academic backend providing task management, study planning, document extraction, and AI assistant.",
    version="1.1.0",
    # Declares a Bearer-token scheme so the /docs page shows an "Authorize" button and actually sends the
    # header (Swagger UI silently drops a plain "Authorization" header field). auto_error=False: it never blocks.
    dependencies=[Depends(HTTPBearer(auto_error=False))],
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def root():
    return {
        "service": "UniPilot AI Backend Service",
        "tagline": "Your studies. Smarter.",
        "status": "online",
        "version": "1.1.0",
        "endpoints": {
            "tasks": "/api/tasks",
            "study_planner": "/api/schedule",
            "study_sessions": "/api/study-sessions",
            "pdf_extraction": "/api/extract-pdf",
            "document_extraction": "/api/extract-document",
            "academic_chat": "/api/chat",
            "deadline_alerts": "/api/notifications/check-deadlines",
            "health": "/health"
        }
    }


@app.exception_handler(StorageError)
async def storage_error_handler(request, exc: StorageError):
    from fastapi.responses import JSONResponse
    return JSONResponse(status_code=exc.status_code, content={"detail": exc.message})


@app.get("/health")
def health():
    gemini_key_present = bool(os.getenv("GEMINI_API_KEY"))
    supabase_url_present = bool(os.getenv("SUPABASE_URL") or os.getenv("VITE_SUPABASE_URL"))
    return {
        "status": "healthy",
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "gemini_configured": gemini_key_present,
        "supabase_configured": supabase_url_present,
        "storage": db.mode,  # "supabase" = data is saved in your database, "memory" = lost on restart
        "engine": "FastAPI + PyMuPDF + Gemini + Deterministic Planning Engine"
    }


# -----------------------------------------------------------------------------
# ACADEMIC TASK MANAGEMENT (CRUD with User Isolation)
# -----------------------------------------------------------------------------

@app.get("/api/tasks", response_model=TaskListResponse)
def list_tasks(
    limit: int = Query(50, ge=1, le=100),
    offset: int = Query(0, ge=0),
    status: Optional[str] = Query(None),
    subject: Optional[str] = Query(None),
    priority: Optional[str] = Query(None),
    user: UserContext = Depends(get_current_user)
):
    """
    Lists tasks belonging strictly to the authenticated user.
    Supports filtering and pagination.
    """
    tasks, total = db.get_tasks(
        user_id=user.user_id,
        limit=limit,
        offset=offset,
        status=status,
        subject=subject,
        priority=priority
    )
    return TaskListResponse(
        tasks=tasks,
        total=total,
        limit=limit,
        offset=offset
    )


@app.post("/api/tasks", response_model=Task, status_code=status.HTTP_201_CREATED)
def create_task(
    payload: TaskCreate,
    user: UserContext = Depends(get_current_user)
):
    """
    Creates a new academic task for the authenticated user.
    """
    created = db.create_task(user_id=user.user_id, task_in=payload)
    return created


@app.get("/api/tasks/{task_id}", response_model=Task)
def get_task(
    task_id: str,
    user: UserContext = Depends(get_current_user)
):
    """
    Retrieves a single task. Enforces user ownership.
    """
    task = db.get_task(user_id=user.user_id, task_id=task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found or access denied.")
    return task


@app.put("/api/tasks/{task_id}", response_model=Task)
def update_task(
    task_id: str,
    payload: TaskUpdate,
    user: UserContext = Depends(get_current_user)
):
    """
    Updates an existing task. Enforces user ownership.
    """
    updated = db.update_task(user_id=user.user_id, task_id=task_id, update_in=payload)
    if not updated:
        raise HTTPException(status_code=404, detail="Task not found or access denied.")
    return updated


@app.delete("/api/tasks/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_task(
    task_id: str,
    user: UserContext = Depends(get_current_user)
):
    """
    Deletes an existing task. Enforces user ownership.
    """
    deleted = db.delete_task(user_id=user.user_id, task_id=task_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Task not found or access denied.")
    return None


# -----------------------------------------------------------------------------
# PRIORITIZATION & STUDY PLANNING
# -----------------------------------------------------------------------------

@app.post("/api/prioritize", response_model=PrioritizationResult)
def prioritize_task(deadline: datetime = Query(...), estimated_hours: float = Query(2.0)):
    """
    Evaluates urgency and importance using deterministic heuristics.
    """
    return evaluate_task_priority(deadline, estimated_hours)


@app.post("/api/schedule", response_model=ScheduleResponse)
def schedule_study(payload: ScheduleRequest):
    """
    Generates a 7-day rolling study schedule from pending tasks.
    Enforces daily hours limits and deadline constraints.
    Accurately flags overloaded schedules.
    """
    return generate_study_plan(
        tasks=payload.tasks,
        daily_available_hours=payload.daily_available_hours,
        start_date_str=payload.start_date
    )


@app.post("/api/study-sessions/confirm", response_model=StudySessionConfirmResponse)
def confirm_study_sessions(
    payload: StudySessionConfirmRequest,
    user: UserContext = Depends(get_current_user)
):
    """
    Saves student-reviewed and confirmed study sessions to persistent storage.
    """
    saved = db.save_study_sessions(user_id=user.user_id, sessions=payload.sessions)
    return StudySessionConfirmResponse(
        success=True,
        confirmed_count=len(saved),
        sessions=saved
    )


@app.get("/api/study-sessions", response_model=List[StudySession])
def get_user_study_sessions(user: UserContext = Depends(get_current_user)):
    """
    Retrieves all saved study sessions for the authenticated user.
    """
    return db.get_study_sessions(user_id=user.user_id)


# -----------------------------------------------------------------------------
# DOCUMENT UNDERSTANDING & PDF EXTRACTION (PyMuPDF + Gemini)
# -----------------------------------------------------------------------------

@app.post("/api/extract-document", response_model=DocumentExtractionResult)
def parse_document_text(payload: DocumentExtractionInput):
    """
    Extracts assignments, due dates, and workload from raw text.
    Uses Gemini when configured, or deterministic parser.
    """
    return extract_with_gemini(
        text=payload.document_text,
        file_name=payload.file_name
    )


@app.post("/api/extract-pdf", response_model=DocumentExtractionResult)
async def upload_and_parse_pdf(
    file: UploadFile = File(...),
    user: UserContext = Depends(get_current_user)
):
    """
    Uploads an academic PDF (syllabus or assignment brief).
    Validates file type (PDF) and size (< 10MB).
    Extracts text using PyMuPDF and parses metadata with Gemini.
    """
    if file.content_type not in ("application/pdf", "application/x-pdf", "application/octet-stream"):
        if not file.filename.lower().endswith(".pdf"):
            raise HTTPException(
                status_code=400,
                detail="Only PDF documents are supported. Please upload a .pdf file."
            )

    # Read contents with 10MB limit
    MAX_BYTES = 10 * 1024 * 1024
    contents = await file.read()
    if len(contents) > MAX_BYTES:
        raise HTTPException(
            status_code=413,
            detail=f"File exceeds maximum allowed size of 10MB ({round(len(contents) / (1024 * 1024), 2)}MB uploaded)."
        )

    # Extract text with PyMuPDF
    try:
        extracted_text, is_scanned = extract_text_from_pdf(contents, max_pages=30)
    except ValueError as ve:
        raise HTTPException(status_code=400, detail=str(ve))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to process PDF: {str(e)}")

    # Parse metadata with Gemini or deterministic fallback
    result = extract_with_gemini(
        text=extracted_text,
        file_name=file.filename,
        is_scanned=is_scanned
    )

    return result


# -----------------------------------------------------------------------------
# ACADEMIC AI ASSISTANT (Chat with Grounding)
# -----------------------------------------------------------------------------

@app.post("/api/chat", response_model=ChatResponse)
def academic_chat(
    payload: ChatRequest,
    user: UserContext = Depends(get_current_user)
):
    """
    Answers student questions grounded strictly in their own tasks and schedule.
    Provides actionable suggestions requiring explicit confirmation.
    """
    # If tasks are not provided in context, pull authenticated user's actual tasks
    ctx = payload.context or {}
    if "tasks" not in ctx:
        user_tasks, _ = db.get_tasks(user_id=user.user_id, limit=20)
        ctx["tasks"] = user_tasks

    if "sessions" not in ctx:
        ctx["sessions"] = db.get_study_sessions(user_id=user.user_id)

    return generate_academic_response(message=payload.message, context=ctx)


# -----------------------------------------------------------------------------
# NOTIFICATIONS & DEADLINE REMINDERS (n8n & Cron Automation)
# -----------------------------------------------------------------------------

@app.post("/api/notifications/check-deadlines", response_model=NotificationCheckResponse)
def check_deadlines_automation(
    payload: Optional[NotificationCheckRequest] = None,
    authorized: bool = Depends(verify_automation_secret),
    authorization: Optional[str] = Header(None, alias="Authorization"),
    x_test_user_id: Optional[str] = Header(None, alias="X-Test-User-Id")
):
    """
    Protected endpoint to check pending deadlines and trigger notifications.
    Can be called via scheduled cron or local n8n Community Edition workflow.
    Requires 'X-Automation-Secret' or valid user Bearer token.
    Enforces 24-hour deduplication to prevent alert spam.
    """
    # Determine user identity if called by a user
    user_id = None
    if authorization:
        try:
            u = get_current_user(authorization=authorization, x_test_user_id=x_test_user_id)
            user_id = u.user_id
        except HTTPException:
            pass

    if payload and payload.tasks:
        tasks_to_check = payload.tasks
    elif user_id:
        tasks_to_check, _ = db.get_tasks(user_id=user_id, status="pending")
    else:
        # Check all pending tasks across the system
        tasks_to_check = db.all_pending_tasks()

    return evaluate_deadline_alerts(tasks=tasks_to_check, user_id=user_id)


@app.get("/api/notifications", response_model=List[DeadlineAlert])
def list_user_notifications(
    unread_only: bool = Query(False),
    user: UserContext = Depends(get_current_user)
):
    """
    Lists notifications and deadline alerts for the authenticated user.
    """
    return db.get_alerts(user_id=user.user_id, unread_only=unread_only)


@app.patch("/api/notifications/{alert_id}/read", status_code=status.HTTP_200_OK)
def mark_notification_read(
    alert_id: str,
    user: UserContext = Depends(get_current_user)
):
    """
    Marks a deadline notification as read.
    """
    success = db.mark_alert_read(user_id=user.user_id, alert_id=alert_id)
    if not success:
        raise HTTPException(status_code=404, detail="Alert not found.")
    return {"status": "read", "id": alert_id}


# Backward compatibility for legacy reminder query
@app.post("/api/reminders", response_model=List[DeadlineAlert])
def legacy_check_deadlines(tasks: List[Task]):
    res = evaluate_deadline_alerts(tasks=tasks)
    return res.active_alerts
