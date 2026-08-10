import os
from dotenv import load_dotenv
from langchain_upstage import ChatUpstage
from langchain_core.messages import SystemMessage, HumanMessage

# 환경 변수 로드
load_dotenv()


class ToneConverterService:
    def __init__(self):
        self.api_key = os.getenv("UPSTAGE_API_KEY")

    def convert_tone(self, text: str, system_prompt: str) -> str:
        """Upstage Solar-Pro3 모델을 사용하여 텍스트 말투를 변환합니다."""
        if not self.api_key:
            raise ValueError("UPSTAGE_API_KEY가 환경변수에 설정되어 있지 않습니다.")

        # ChatUpstage 인스턴스 생성 (Solar-Pro 모델)
        llm = ChatUpstage(
            model="solar-pro",
            upstage_api_key=self.api_key,
        )

        messages = [
            SystemMessage(
                content=(
                    f"{system_prompt}\n"
                    "주의사항: 인사말이나 불필요한 서두/맺음 설명, 안내 문구 없이 "
                    "상대방에게 바로 보낼 수 있는 '변환된 메시지 본문'만 출력하세요."
                )
            ),
            HumanMessage(content=f"변환할 원문: {text}"),
        ]

        response = llm.invoke(messages)
        return response.content.strip()


tone_converter_service = ToneConverterService()
