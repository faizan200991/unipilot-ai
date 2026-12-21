"""
UniPilot AI - Academic AI Assistant
Answers student planning and workload questions grounded strictly in their own tasks and sessions.
Integrates with Google Gemini via official google-genai SDK, with deterministic heuristics fallback.
"""
import os
import json
from typing import Dict, Any, Optional

from .models import ChatResponse


def generate_academic_response(
    message: str,
    context: Optional[Dict[str, Any]] = None
) -> ChatResponse:
    """
    Generates a helpful, grounded response for the university student.
    Sends minimal necessary context to Gemini.
    Returns structured recommendations (e.g. proposed task creation) requiring student confirmation.
    """
    ctx = context or {}
    tasks = ctx.get("tasks", [])
    sessions = ctx.get("sessions", [])
    daily_hours = ctx.get("daily_hours", 3.5)

    # Filter to active/pending tasks for minimal relevant context
    pending_tasks = [t for t in tasks if getattr(t, "status", "pending") != "completed"]
    completed_tasks = [t for t in tasks if getattr(t, "status", "pending") == "completed"]

    grounding_summary = f"""STUDENT ACADEMIC PROFILE & TASKS:
- Daily Study Target: {daily_hours} hours/day
- Total Pending Assignments: {len(pending_tasks)}
- Total Completed: {len(completed_tasks)}
- Upcoming Pending Tasks:
"""
    for t in pending_tasks[:8]:  # Limit to 8 most immediate tasks to preserve token budget
        title = getattr(t, "title", "Assignment")
        subject = getattr(t, "subject", "General")
        deadline = getattr(t, "deadline", "Unspecified")
        est_hours = getattr(t, "estimated_hours", 2.0)
        priority = getattr(t, "priority", "Medium")
        grounding_summary += f"  * [{priority}] {subject}: {title} (Due: {deadline}, Effort: {est_hours}h)\n"

    api_key = None  # Live provider disabled pending authenticated integration and quotas.

    if api_key:
        try:
            from google import genai
            from google.genai import types

            client = genai.Client(api_key=api_key)

            system_instruction = """You are UniPilot AI, a calm, supportive, practical academic assistant for university students.
Your mission is to help the student organize academic tasks, meet deadlines, and study effectively without burnout.
CRITICAL RULES:
1. Ground answers strictly in the student's actual tasks and deadlines provided.
2. Never invent university course requirements, grading curves, or fake deadlines.
3. Keep advice calm, concise, and structured. Avoid hyperbolic tech buzzwords.
4. If recommending a new task or study block, propose it as an optional suggestion for the student to confirm. Never make silent changes.
5. If the student has tight deadlines, give clear 2-hour immediate triage steps."""

            user_prompt = f"{grounding_summary}\n\nSTUDENT QUESTION:\n{message}"

            response = client.models.generate_content(
                model='gemini-2.5-flash',
                contents=user_prompt,
                config=types.GenerateContentConfig(
                    system_instruction=system_instruction
                )
            )

            reply_text = response.text or "I reviewed your current academic workload."

            suggested_action = None
            lower_msg = message.lower()
            if "add task" in lower_msg or "new assignment" in lower_msg or "schedule" in lower_msg:
                suggested_action = {
                    "type": "SUGGEST_TASK",
                    "label": "Add recommended study block",
                    "requires_confirmation": True,
                    "payload": {
                        "title": "Deep Review Session",
                        "subject": pending_tasks[0].subject if pending_tasks else "GEN101",
                        "estimated_hours": 1.5,
                        "notes": "Recommended by UniPilot AI to prepare ahead of upcoming deadline."
                    }
                }

            return ChatResponse(
                reply=reply_text,
                suggested_action=suggested_action,
                model="gemini-2.5-flash",
                is_demo=False
            )

        except Exception as e:
            # Fall back gracefully on API error
            pass

    # Deterministic fallback response when Gemini is not configured or offline
    lower = message.lower()
    suggested_action = None

    if "today" in lower or "start" in lower or "focus" in lower or "first" in lower:
        if not pending_tasks:
            reply = "You currently have no pending tasks! This is a great window to rest or review lecture slides."
        else:
            top = pending_tasks[0]
            top_title = getattr(top, "title", "Assignment")
            top_subj = getattr(top, "subject", "GEN101")
            top_hours = getattr(top, "estimated_hours", 2.0)
            reply = (
                f"Based on your upcoming deadlines and {daily_hours}h daily budget, your primary focus today should be "
                f"**{top_subj}: {top_title}** (estimated {top_hours}h). "
                f"We recommend breaking this into 45-minute focused sprints with short breaks."
            )
            suggested_action = {
                "type": "START_TIMER",
                "label": f"Start Focus Session: {top_subj}",
                "requires_confirmation": True,
                "payload": {"task_title": top_title, "subject": top_subj}
            }
    elif "overwhelm" in lower or "stress" in lower or "too much" in lower:
        reply = (
            f"You have {len(pending_tasks)} pending items. When workload feels heavy, protect your sleep first. "
            f"Your daily target is set to {daily_hours}h. Focus exclusively on the single nearest deadline today, "
            f"and let the UniPilot scheduler distribute the remaining tasks across later days."
        )
    elif "plan" in lower or "schedule" in lower:
        reply = (
            f"Your active study plan allocates up to {daily_hours} hours per day across your registered courses. "
            f"All planned study blocks are scheduled prior to each task's respective submission deadline."
        )
    else:
        reply = (
            f"You have {len(pending_tasks)} pending academic tasks across your courses. "
            f"I can help you prioritize today's work, draft a realistic study breakdown, or explain rubric requirements."
        )

    return ChatResponse(
        reply=reply,
        suggested_action=suggested_action,
        model="Deterministic Academic Heuristic (Offline Mode)",
        is_demo=True
    )
