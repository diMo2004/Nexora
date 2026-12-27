from __future__ import annotations

import re
import zipfile
from io import BytesIO
from pathlib import PurePath
from xml.etree import ElementTree

import fitz

MAX_UPLOAD_BYTES = 10 * 1024 * 1024
MAX_EXTRACTED_CHARS = 150_000
MAX_PDF_PAGES = 30
SECTION_HEADINGS = {
    "skills": "skills",
    "technical skills": "skills",
    "core competencies": "skills",
    "experience": "experiences",
    "work experience": "experiences",
    "professional experience": "experiences",
    "employment history": "experiences",
    "internships": "internships",
    "internship experience": "internships",
    "projects": "projects",
    "personal projects": "projects",
    "education": "education",
    "achievements": "achievements",
    "awards": "achievements",
    "certifications": "certifications",
    "certificates": "certifications",
}


class ResumeExtractionError(ValueError):
    """Raised for unsupported or malformed resume uploads."""


def _docx_text(contents: bytes) -> str:
    try:
        with zipfile.ZipFile(BytesIO(contents)) as archive:
            names = set(archive.namelist())
            if "word/document.xml" not in names or "[Content_Types].xml" not in names:
                raise ResumeExtractionError("Invalid DOCX container.")
            expanded_bytes = sum(info.file_size for info in archive.infolist())
            if len(names) > 1000 or expanded_bytes > 20 * 1024 * 1024:
                raise ResumeExtractionError("DOCX expands beyond the parsing limit.")
            document = ElementTree.fromstring(archive.read("word/document.xml"))
    except (zipfile.BadZipFile, ElementTree.ParseError, KeyError) as error:
        raise ResumeExtractionError("Invalid DOCX document.") from error
    namespace = {"w": "http://schemas.openxmlformats.org/wordprocessingml/2006/main"}
    paragraphs: list[str] = []
    for paragraph in document.findall(".//w:p", namespace):
        value = "".join(node.text or "" for node in paragraph.findall(".//w:t", namespace)).strip()
        if value:
            paragraphs.append(value)
    return "\n".join(paragraphs)


def _pdf_text(contents: bytes) -> str:
    try:
        document = fitz.open(stream=contents, filetype="pdf")
    except (fitz.FileDataError, RuntimeError) as error:
        raise ResumeExtractionError("Invalid PDF document.") from error
    try:
        if document.needs_pass:
            raise ResumeExtractionError("Password-protected PDFs are not supported.")
        if document.page_count > MAX_PDF_PAGES:
            raise ResumeExtractionError("PDF exceeds the 30 page parsing limit.")
        return "\n".join(page.get_text(sort=True) for page in document)
    finally:
        document.close()


def _sections(text: str) -> list[dict[str, str]]:
    lines = [line.strip() for line in text.splitlines()]
    blocks: list[tuple[str, list[str]]] = [("additional", [])]
    current = "additional"
    for line in lines:
        normalized = re.sub(r"[^a-z ]", "", line.lower()).strip()
        recognized = SECTION_HEADINGS.get(normalized) if len(line) <= 60 else None
        if recognized:
            current = recognized
            blocks.append((current, []))
        elif line:
            blocks[-1][1].append(line)
    result: list[dict[str, str]] = []
    for section, content in blocks:
        value = "\n".join(content).strip()
        if value:
            result.append({"section": section, "text": value})
    return result


def _provisional_records(text: str) -> list[dict[str, object]]:
    records: list[dict[str, object]] = []
    for block in _sections(text):
        section = block["section"]
        content = block["text"]
        if section == "skills":
            names = [part.strip(" •\t-") for part in re.split(r"[,;|\n]+", content)]
            records.extend({"section": "skills", "data": {"name": name}} for name in names if name)
            continue
        chunks = [chunk.strip() for chunk in re.split(r"\n\s*\n", content) if chunk.strip()]
        for chunk in chunks:
            first_line = chunk.splitlines()[0].strip(" •\t-")[:200] or "Imported resume details"
            if section in ("experiences", "internships"):
                data = {"title": first_line, "details": chunk}
            elif section == "education":
                data = {"institution": first_line, "details": chunk}
            elif section == "certifications":
                data = {"name": first_line, "details": chunk}
            else:
                data = {"title": first_line, "description": chunk}
            records.append({"section": section, "data": data})
    if not records:
        records.append(
            {
                "section": "additional",
                "data": {
                    "title": "Review imported resume content",
                    "description": text[:MAX_EXTRACTED_CHARS],
                },
            }
        )
    return records[:50]


def extract_resume(filename: str, media_type: str, contents: bytes) -> dict[str, object]:
    if not contents or len(contents) > MAX_UPLOAD_BYTES:
        raise ResumeExtractionError("Resume must be between 1 byte and 10 MB.")
    extension = PurePath(filename).suffix.lower()
    if extension == ".pdf":
        if not contents.startswith(b"%PDF-"):
            raise ResumeExtractionError("File content does not match the PDF extension.")
        text = _pdf_text(contents)
    elif extension == ".docx":
        if not contents.startswith(b"PK"):
            raise ResumeExtractionError("File content does not match the DOCX extension.")
        text = _docx_text(contents)
    elif extension in (".txt", ".md"):
        try:
            text = contents.decode("utf-8-sig")
        except UnicodeDecodeError as error:
            raise ResumeExtractionError("Text resume must be UTF-8.") from error
    else:
        raise ResumeExtractionError("Only PDF, DOCX, TXT, and MD resumes are supported.")
    normalized = "\n".join(line.rstrip() for line in text.replace("\x00", "").splitlines()).strip()
    if not normalized:
        raise ResumeExtractionError("No readable text was found in the resume.")
    if len(normalized) > MAX_EXTRACTED_CHARS:
        raise ResumeExtractionError("Resume text exceeds the extraction limit.")
    return {
        "text": normalized,
        "records": _provisional_records(normalized),
        "mediaType": media_type,
    }
