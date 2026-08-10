from pydantic import BaseModel, Field


class ConvertRequest(BaseModel):
    text: str = Field(..., min_length=1, description="변환할 원문 텍스트")
    target_audience: str = Field(
        ...,
        description="수신 대상 (boss: 상사/임원, colleague: 타팀동료, client: 고객/외부, team: 팀내동료)",
    )


class ConvertResponse(BaseModel):
    converted_text: str = Field(..., description="변환된 어조 텍스트")
    target_audience: str = Field(..., description="선택한 수신 대상")
    original_text: str = Field(..., description="원문 텍스트")
