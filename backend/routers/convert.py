from fastapi import APIRouter, HTTPException, status
from models.schemas import ConvertRequest, ConvertResponse
from prompts.templates import get_prompt_for_audience
from services.tone_converter import tone_converter_service

router = APIRouter()

ALLOWED_AUDIENCES = {"boss", "colleague", "client", "team"}


@router.post(
    "/convert",
    response_model=ConvertResponse,
    status_code=status.HTTP_200_OK,
    summary="업무 말투 변환 API",
    description="입력한 원문 텍스트를 지정한 수신 대상 어조에 맞춰 변환합니다.",
)
async def convert_text(request: ConvertRequest):
    if not request.text or not request.text.strip():
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="text 필드는 필수이며 최소 1자 이상이어야 합니다.",
        )

    if request.target_audience not in ALLOWED_AUDIENCES:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"유효하지 않은 target_audience입니다. 허용값: {', '.join(ALLOWED_AUDIENCES)}",
        )

    try:
        system_prompt = get_prompt_for_audience(request.target_audience)
        converted_result = tone_converter_service.convert_tone(
            text=request.text.strip(), system_prompt=system_prompt
        )

        return ConvertResponse(
            converted_text=converted_result,
            target_audience=request.target_audience,
            original_text=request.text.strip(),
        )

    except ValueError as ve:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(ve)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"LLM API 호출 중 오류가 발생했습니다: {str(e)}",
        )
