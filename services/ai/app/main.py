from urllib.parse import unquote

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse

from app.resume import ResumeExtractionError, extract_resume

app = FastAPI(title="Nexora AI and Document Service", version="0.1.0")


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok", "service": "ai"}


@app.post("/v1/resume/extract")
async def resume_extract(request: Request) -> JSONResponse:
    filename = unquote(request.headers.get("x-file-name", ""))
    media_type = request.headers.get("content-type", "application/octet-stream")
    contents = await request.body()
    try:
        return JSONResponse(extract_resume(filename, media_type, contents))
    except ResumeExtractionError as error:
        return JSONResponse({"error": str(error)}, status_code=400)
