from fastapi import APIRouter, Depends

from app.adapters.llm.base import LLMClient
from app.api.deps import get_llm, get_target
from app.api.schemas import AskRequest
from app.core.config import Settings, get_settings
from app.domain.models import AskResult
from app.services.ask import ask

router = APIRouter(tags=["ask"])


@router.post("/ask", response_model=AskResult)
def post_ask(
    body: AskRequest,
    settings: Settings = Depends(get_settings),
    llm: LLMClient = Depends(get_llm),
) -> AskResult:
    target = get_target(body.connection_id, settings)
    return ask(body.question, target, llm, settings)


# TODO(phase 2): GET /queries?connection_id=  and  POST /queries/{id}/feedback
