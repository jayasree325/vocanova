from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.api.deps import get_current_user
from app.models.models import User
from app.schemas.schemas import MemoryDNAOut
from app.services.memory_dna_service import MemoryDNAService

router = APIRouter(prefix="/memory-dna", tags=["Signature Feature: Memory DNA"])

@router.get("", response_model=MemoryDNAOut)
async def get_user_memory_dna(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    dna = await MemoryDNAService.update_memory_dna_for_user(current_user.id, db)
    return MemoryDNAOut.model_validate(dna)
