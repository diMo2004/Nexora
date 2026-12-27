from __future__ import annotations

from io import BytesIO
from zipfile import ZipFile

import fitz
import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.resume import ResumeExtractionError, extract_resume


def test_extracts_text_resume_into_unverified_profile_sections() -> None:
    result = extract_resume(
        "career.txt",
        "text/plain",
        b"Devesh Modi\n\nSkills\nPython, TypeScript\n\nProjects\nNexora - Built a profile tool",
    )
    assert result["text"].startswith("Devesh Modi")
    assert result["records"] == [
        {"section": "additional", "data": {"title": "Devesh Modi", "description": "Devesh Modi"}},
        {"section": "skills", "data": {"name": "Python"}},
        {"section": "skills", "data": {"name": "TypeScript"}},
        {
            "section": "projects",
            "data": {
                "title": "Nexora - Built a profile tool",
                "description": "Nexora - Built a profile tool",
            },
        },
    ]


def test_rejects_extension_that_does_not_match_file_content() -> None:
    with pytest.raises(ResumeExtractionError, match="does not match"):
        extract_resume("resume.pdf", "application/pdf", b"not a pdf")


def test_extracts_pdf_text() -> None:
    document = fitz.open()
    page = document.new_page()
    page.insert_text((72, 72), "Skills\nPython")
    contents = document.tobytes()
    document.close()
    result = extract_resume("resume.pdf", "application/pdf", contents)
    assert "Python" in result["text"]
    assert {"section": "skills", "data": {"name": "Python"}} in result["records"]


def test_extracts_docx_text() -> None:
    document_xml = b"""<?xml version="1.0" encoding="UTF-8"?>
    <w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
      <w:body><w:p><w:r><w:t>Education</w:t></w:r></w:p>
      <w:p><w:r><w:t>Example University</w:t></w:r></w:p></w:body>
    </w:document>"""
    content_types = b"""<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"/>"""
    output = BytesIO()
    with ZipFile(output, "w") as archive:
        archive.writestr("[Content_Types].xml", content_types)
        archive.writestr("word/document.xml", document_xml)
    result = extract_resume(
        "resume.docx",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        output.getvalue(),
    )
    assert "Example University" in result["text"]
    assert result["records"][0]["section"] == "education"


def test_upload_endpoint_returns_only_provisional_extracted_records() -> None:
    with TestClient(app) as client:
        response = client.post(
            "/v1/resume/extract",
            content=b"Skills\nPython",
            headers={"content-type": "text/plain", "x-file-name": "resume.txt"},
        )
    assert response.status_code == 200
    assert response.json()["records"] == [{"section": "skills", "data": {"name": "Python"}}]


def test_upload_endpoint_limits_empty_and_oversize_files() -> None:
    with TestClient(app) as client:
        empty = client.post(
            "/v1/resume/extract", content=b"", headers={"x-file-name": "resume.txt"}
        )
        large = client.post(
            "/v1/resume/extract",
            content=b"x" * (10 * 1024 * 1024 + 1),
            headers={"x-file-name": "resume.txt"},
        )
    assert empty.status_code == 400
    assert large.status_code == 400
