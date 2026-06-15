import os
import tempfile
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.config import settings
from app.core.deps import get_current_user, get_optional_user
from app.db.session import get_db
from app.models import DiseaseReport, ScanHistory, User
from app.schemas import ScanResponse, VoiceQueryRequest, VoiceQueryResponse
from app.services.ai import analyze_plant_image, answer_farmer_question

router = APIRouter(tags=["plant-analysis"])
ALLOWED_TYPES = {"image/jpeg", "image/png", "image/webp"}


@router.get("/ai-status")
async def ai_status():
    key = settings.openai_api_key or ""
    configured = key.startswith("sk-")
    return {
        "configured": configured,
        "model": settings.openai_vision_model,
        "message": "OpenAI key is configured." if configured else "OPENAI_API_KEY is missing or does not start with sk-."
    }


@router.post("/scan", response_model=ScanResponse)
async def scan(
    image: UploadFile = File(...),
    db: AsyncSession = Depends(get_db),
    current_user: User | None = Depends(get_optional_user)
):
    if image.content_type not in ALLOWED_TYPES:
        raise HTTPException(status_code=400, detail="Only JPEG, PNG, and WEBP images are supported")
    max_bytes = settings.max_upload_mb * 1024 * 1024
    tmp_path = None
    try:
        with tempfile.NamedTemporaryFile(delete=False, suffix=".jpg") as tmp:
            tmp_path = tmp.name
            size = 0
            while chunk := await image.read(1024 * 1024):
                size += len(chunk)
                if size > max_bytes:
                    raise HTTPException(status_code=413, detail="Image is too large")
                tmp.write(chunk)
        analysis = await analyze_plant_image(tmp_path)
    finally:
        if tmp_path and os.path.exists(tmp_path):
            os.unlink(tmp_path)
    scan_row = ScanHistory(
        user_id=current_user.id if current_user else None,
        plant_type=analysis.plant_type,
        disease_name=analysis.disease_name,
        confidence=analysis.confidence,
        healthy=analysis.healthy
    )
    db.add(scan_row)
    if analysis.disease_name:
        report = await db.scalar(select(DiseaseReport).where(DiseaseReport.disease_name == analysis.disease_name))
        if not report:
            db.add(DiseaseReport(
                disease_name=analysis.disease_name,
                symptoms=analysis.symptoms,
                causes=analysis.causes,
                prevention=analysis.prevention,
                treatments=analysis.treatments
            ))
    await db.commit()
    await db.refresh(scan_row)
    return {**analysis.__dict__, "id": scan_row.id, "created_at": scan_row.created_at}


@router.get("/history")
async def history(db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    rows = (
        await db.scalars(
            select(ScanHistory)
            .where((ScanHistory.user_id == current_user.id) | (ScanHistory.user_id.is_(None)))
            .order_by(ScanHistory.created_at.desc())
            .limit(100)
        )
    ).all()
    return [
        {
            "id": row.id,
            "plant_type": row.plant_type,
            "disease_name": row.disease_name,
            "confidence": row.confidence,
            "healthy": row.healthy,
            "image_url": row.image_url,
            "created_at": row.created_at,
        }
        for row in rows
    ]


@router.get("/disease/{disease_id}")
async def disease(disease_id: str, db: AsyncSession = Depends(get_db)):
    report = await db.get(DiseaseReport, disease_id)
    if not report:
        raise HTTPException(status_code=404, detail="Disease not found")
    return report


@router.post("/voice-query", response_model=VoiceQueryResponse)
async def voice_query(payload: VoiceQueryRequest):
    return {"answer": answer_farmer_question(payload.question, payload.language)}
