import re

from fastapi import APIRouter, Response

from app.schemas.simulation import AdvisoryRequest
from app.services.advisory_engine import generate_advisory
from app.services.report_generator import generate_report

router = APIRouter(prefix="/api", tags=["advisory"])


@router.post("/advisory")
def advisory(payload: AdvisoryRequest) -> dict:
    return generate_advisory(payload.grid_id, payload.language)


@router.get("/report/{grid_id}")
def report(grid_id: str) -> dict:
    return generate_report(grid_id)


@router.get(
    "/report/{grid_id}/pdf",
    response_class=Response,
    responses={200: {"content": {"application/pdf": {}}, "description": "Evidence report as a PDF"}},
)
def report_pdf(grid_id: str) -> Response:
    # generate_report raises 404 for an unknown ward before any PDF work starts.
    data = generate_report(grid_id)
    from app.services.pdf_report import build_report_pdf

    pdf = build_report_pdf(data, grid_id)
    slug = re.sub(r"[^a-z0-9]+", "-", data["ward"].lower()).strip("-")
    return Response(
        content=pdf,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f'attachment; filename="{slug}-airguardian-report.pdf"',
            "Cache-Control": "no-store",
        },
    )
