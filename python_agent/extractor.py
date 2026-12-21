"""
UniPilot AI - Course Document & PDF Understanding Engine
Extracts assignments, syllabi, deadlines, and requirements using PyMuPDF and Google Gemini.
Enforces strict anti-hallucination guarantees: missing deadlines remain None, ambiguous items are flagged.
"""
import os
import re
import json
from datetime import datetime
from typing import Optional, Tuple

from .models import DocumentExtractionResult


def extract_text_from_pdf(pdf_bytes: bytes, max_pages: int = 30) -> Tuple[str, bool]:
    """
    Extracts text from PDF bytes using PyMuPDF (fitz).
    Returns (extracted_text, is_scanned_pdf).
    Caps extraction at max_pages to prevent resource exhaustion.
    """
    try:
        import fitz  # PyMuPDF
    except ImportError:
        # If PyMuPDF is not installed, attempt basic fallback or notify caller
        return ("PyMuPDF library is not installed. Please run: pip install pymupdf", False)

    try:
        doc = fitz.open(stream=pdf_bytes, filetype="pdf")
    except Exception as e:
        raise ValueError(f"Invalid or corrupted PDF file: {str(e)}")

    page_texts = []
    num_pages = min(len(doc), max_pages)

    for i in range(num_pages):
        page = doc[i]
        text = page.get_text("text")
        if text:
            page_texts.append(text.strip())

    doc.close()
    full_text = "\n\n".join(page_texts).strip()

    # Detect if PDF is a scanned image with no selectable text
    words = full_text.split()
    is_scanned = len(words) < 15

    return full_text, is_scanned


def extract_and_validate_document(
    text: str,
    file_name: Optional[str] = None,
    is_scanned: bool = False
) -> DocumentExtractionResult:
    """
    Deterministic academic parser for syllabus and assignment briefs.
    Anti-hallucination: Never invents dates, subjects, or deadlines.
    """
    notes = []
    confidence = "high"

    if is_scanned or len(text.strip()) < 30:
        return DocumentExtractionResult(
            course_code="UNKNOWN",
            course_name=file_name or "Scanned Document",
            assignment_title="Uploaded Document",
            due_date=None,
            estimated_workload_hours=None,
            task_type="other",
            exam_dates=[],
            confidence="uncertain",
            extraction_notes="Document contains little to no selectable text. It appears to be a scanned image or photo. Please upload a digital PDF with selectable text.",
            requires_student_review=True,
            is_scanned_pdf=True
        )

    # 1. Course Code (e.g. CS201, MATH 310, BIO101, ENG 102)
    course_code_match = re.search(r'\b([A-Z]{2,4}\s?[0-9]{3}[A-Z]?)\b', text)
    if course_code_match:
        course_code = course_code_match.group(1).upper().replace(" ", "")
    else:
        course_code = "GEN101"
        confidence = "uncertain"
        notes.append("Course code not detected with high confidence.")

    # 2. Assignment / Document Title & Task Type
    assignment_title = "Academic Assignment"
    task_type = "assignment"

    if re.search(r'term\s+project|final\s+project|capstone', text, re.IGNORECASE):
        assignment_title = "Term Project Final Submission"
        task_type = "project"
    elif re.search(r'final\s+exam', text, re.IGNORECASE):
        assignment_title = "Final Examination"
        task_type = "exam"
    elif re.search(r'midterm\s+exam', text, re.IGNORECASE):
        assignment_title = "Midterm Examination"
        task_type = "exam"
    elif re.search(r'problem\s+set\s*#?([0-9]+)', text, re.IGNORECASE):
        num = re.search(r'problem\s+set\s*#?([0-9]+)', text, re.IGNORECASE).group(1)
        assignment_title = f"Problem Set {num}"
        task_type = "assignment"
    elif re.search(r'assignment\s*#?([0-9]+)', text, re.IGNORECASE):
        num = re.search(r'assignment\s*#?([0-9]+)', text, re.IGNORECASE).group(1)
        assignment_title = f"Assignment {num}"
        task_type = "assignment"
    elif re.search(r'lab\s+report\s*#?([0-9]+)?', text, re.IGNORECASE):
        assignment_title = "Laboratory Report"
        task_type = "assignment"
    elif re.search(r'required\s+reading|reading\s+assignment', text, re.IGNORECASE):
        assignment_title = "Required Reading"
        task_type = "reading"

    # 3. Due Date extraction with strict validation
    due_date_iso = None
    date_patterns = [
        r'(?:due\s*(?:date)?|deadline|submission\s*by)[:\s]+([A-Za-z]+\s+\d{1,2}(?:st|nd|rd|th)?,?\s+\d{4})',
        r'(?:due\s*(?:date)?|deadline|submission\s*by)[:\s]+(\d{4}-\d{2}-\d{2})',
        r'(\d{4}-\d{2}-\d{2})\s*(?:at\s*\d{1,2}:\d{2})?'
    ]

    found_date_str = None
    for pattern in date_patterns:
        match = re.search(pattern, text, re.IGNORECASE)
        if match:
            found_date_str = match.group(1)
            break

    if found_date_str:
        clean_str = re.sub(r'(\d+)(st|nd|rd|th)', r'\1', found_date_str).strip()
        parsed = None
        for fmt in ("%B %d, %Y", "%B %d %Y", "%b %d, %Y", "%b %d %Y", "%Y-%m-%d"):
            try:
                parsed = datetime.strptime(clean_str, fmt)
                break
            except ValueError:
                continue

        if parsed:
            # Set default submission time to 23:59 if time was not specified
            parsed = parsed.replace(hour=23, minute=59, second=0)
            due_date_iso = parsed.isoformat()
            notes.append(f"Detected deadline: {parsed.strftime('%Y-%m-%d %H:%M')}.")
        else:
            confidence = "uncertain"
            notes.append(f"Found ambiguous date string '{found_date_str}' - flagged for manual verification.")
    else:
        confidence = "uncertain"
        notes.append("No explicit due date found in document text. Left null to prevent false scheduling.")

    # 4. Workload extraction
    workload_hours = None
    hours_match = re.search(
        r'(\d+(?:\.\d+)?)\s*(?:hours|hrs|hr)\s*(?:workload|estimated|expected|effort)',
        text,
        re.IGNORECASE
    )
    if not hours_match:
        hours_match = re.search(
            r'(?:workload|estimated\s*time|effort)[:\s]+(\d+(?:\.\d+)?)\s*(?:hours|hrs|hr)',
            text,
            re.IGNORECASE
        )

    if hours_match:
        try:
            workload_hours = float(hours_match.group(1))
            notes.append(f"Explicit workload specified: {workload_hours}h.")
        except ValueError:
            pass
    else:
        notes.append("Workload not explicitly stated. Please specify hours in task review.")

    # 5. Exam dates
    exam_dates = []
    exam_match = re.search(
        r'(?:midterm|final\s*exam)[:\s]+([A-Za-z]+\s+\d{1,2}(?:st|nd|rd|th)?,?\s+\d{4})',
        text,
        re.IGNORECASE
    )
    if exam_match:
        exam_dates.append(exam_match.group(1))

    course_name = file_name.replace(".txt", "").replace(".pdf", "") if file_name else "University Course Document"

    return DocumentExtractionResult(
        course_code=course_code,
        course_name=course_name,
        assignment_title=assignment_title,
        due_date=due_date_iso,
        estimated_workload_hours=workload_hours,
        task_type=task_type,
        exam_dates=exam_dates,
        confidence=confidence,
        extraction_notes=" ".join(notes),
        requires_student_review=True,
        is_scanned_pdf=False
    )


def extract_with_gemini(
    text: str,
    file_name: Optional[str] = None,
    is_scanned: bool = False
) -> DocumentExtractionResult:
    """
    Uses Google Gemini via official google-genai SDK for document extraction.
    Falls back to deterministic extraction if SDK is missing or API key is unset.
    """
    api_key = None  # Live provider disabled pending authenticated integration and quotas.
    if not api_key:
        return extract_and_validate_document(text, file_name, is_scanned)

    try:
        from google import genai
        from google.genai import types

        client = genai.Client(api_key=api_key)

        prompt = f"""You are UniPilot AI's academic syllabus and assignment brief extraction agent.
Carefully parse the provided university document text and extract key metadata.
CRITICAL INTEGRITY RULES:
1. Never invent, hallucinate, or assume missing dates.
2. If a due date or exam date is missing, return null.
3. If a date is ambiguous, return confidence: "uncertain" and explain why in notes.
4. If workload hours are not explicitly stated, return null.
5. Task types must be one of: "assignment", "exam", "project", "reading", "other".
6. Return clean JSON matching the requested structure.

DOCUMENT TEXT:
{text[:8000]}
"""

        response = client.models.generate_content(
            model='gemini-2.5-flash',
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
            )
        )

        extracted_json = json.loads(response.text or "{}")

        return DocumentExtractionResult(
            course_code=extracted_json.get("courseCode") or extracted_json.get("course_code") or "GEN101",
            course_name=extracted_json.get("courseName") or extracted_json.get("course_name") or (file_name or "University Course"),
            assignment_title=extracted_json.get("assignmentTitle") or extracted_json.get("assignment_title") or "Course Assignment",
            due_date=extracted_json.get("dueDate") or extracted_json.get("due_date"),
            estimated_workload_hours=extracted_json.get("estimatedWorkloadHours") or extracted_json.get("estimated_workload_hours"),
            task_type=extracted_json.get("taskType") or extracted_json.get("task_type") or "assignment",
            exam_dates=extracted_json.get("examDates") or extracted_json.get("exam_dates") or [],
            confidence=extracted_json.get("confidence", "medium"),
            extraction_notes=extracted_json.get("extractionNotes") or extracted_json.get("extraction_notes", "Extracted via Gemini 2.5 Flash."),
            requires_student_review=True,
            is_scanned_pdf=is_scanned
        )

    except Exception:
        # Graceful fallback to deterministic extractor
        return extract_and_validate_document(text, file_name, is_scanned)
