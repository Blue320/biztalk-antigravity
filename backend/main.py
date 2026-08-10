import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse

from routers import convert

app = FastAPI(
    title="업무 말투 변환기 API",
    description="Upstage Solar-Pro3 기반 비즈니스 메시지 어조 자동 변환 서비스 API",
    version="1.0.0",
)

# CORS 설정
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # 개발 및 배포 환경 대응
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# API 라우터 포함
app.include_router(convert.router, prefix="/api")


# Health Check 엔드포인트
@app.get(
    "/health",
    summary="서버 헬스 체크",
    description="서버의 구동 상태를 확인합니다.",
)
async def health_check():
    return {"status": "ok"}


# 프론트엔드 정적 파일 라우팅 (index.html이 존재하는 경우)
FRONTEND_DIR = os.path.join(os.path.dirname(__file__), "..", "frontend")
if os.path.exists(FRONTEND_DIR):
    css_dir = os.path.join(FRONTEND_DIR, "css")
    js_dir = os.path.join(FRONTEND_DIR, "js")
    if os.path.exists(css_dir):
        app.mount("/css", StaticFiles(directory=css_dir), name="css")
    if os.path.exists(js_dir):
        app.mount("/js", StaticFiles(directory=js_dir), name="js")


@app.get("/", include_in_schema=False)
async def read_index():
    index_path = os.path.join(FRONTEND_DIR, "index.html")
    if os.path.exists(index_path):
        return FileResponse(index_path)
    return {"message": "업무 말투 변환기 API 서버가 구동 중입니다. /docs 에서 API를 확인하세요."}
