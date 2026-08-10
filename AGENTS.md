# AGENTS.md — Antigravity 에이전트 개발 지침서

이 문서는 **업무 말투 변환기 (biztalk_antigravity)** 프로젝트를 개발하고 유지보수할 때 **Google Antigravity AI 에이전트**가 반드시 준수해야 하는 개발 원칙, 규칙 및 프로젝트 개요를 담고 있습니다.

---

## 1. 프로젝트 개요 (Project Overview)

- **프로젝트명**: 업무 말투 변환기 (BizTalk Antigravity)
- **목적**: 사용자가 입력한 메시지를 받는 수신 대상(상사/임원, 타팀 동료, 고객/외부, 팀 내 동료)에 따라 적절한 비즈니스 업무 어조로 자동 변환해주는 웹 서비스.
- **핵심 기능**:
  - 원문 텍스트 입력 및 수신 대상(4종) 선택 (`boss`, `colleague`, `client`, `team`)
  - FastAPI 및 Upstage `Solar-Pro3` LLM 기반 어조 변환 API 호출
  - 변환 결과 화면 출력 및 클립보드 복사 기능

### 기술 스택 (Tech Stack)
- **백엔드**: Python 3.11+, FastAPI, Uvicorn, LangChain, `langchain-upstage` (Upstage `Solar-Pro3`), `python-dotenv`, Pydantic
- **프론트엔드**: HTML5, Tailwind CSS v3 (Play CDN), Vanilla JavaScript (ES6+)
- **배포 & 버전관리**: Git / GitHub, Vercel (백엔드+프론트엔드 공동 배포)

---

## 2. Antigravity 개발 원칙 & 규칙 (Development Rules)

### 2-1. 바이브 코딩 3원칙 (Core Vibe Coding Principles)
1. **완료 기준을 먼저 정의하라**
   - PRD의 완료 체크리스트에 명시된 범위 내의 작업만 진행합니다.
   - 요청받지 않은 과도한 기능(로그인, DB 이력 저장, 복잡한 인증 등)을 임의로 추가하지 않습니다.
2. **조사 먼저, 구현 나중**
   - 외부 라이브러리(`langchain-upstage`, FastAPI 등) 연동 시 사전에 최신 연동 방식과 공식 문서를 먼저 파악한 후 코드를 작성합니다.
3. **버그는 분석 먼저, 수정 나중**
   - 에러 발생 시 섣부르게 코드를 고치지 않고, 에러의 근본 원인을 먼저 분석 및 공유한 후 수정을 진행합니다.

---

### 2-2. 글로벌 보안 및 시스템 안전 지침 (Security & Safety Guidelines)
- **민감 정보 보호**: `.env`, `secrets.*` 등 환경 변수 및 API 키가 포함된 파일의 내용을 노출하거나 무단 수정하지 않습니다. `.env`는 반드시 `.gitignore`에 등록되어야 합니다.
- **비가역적/파괴적 명령 금지**: `git push --force`, `git reset --hard`, `git clean -fd`, `rm -rf` 등 파괴적 또는 비가역적 작업은 절대 임의 실행하지 않습니다.
- **사전 계획 승인 (Plan First)**: 5단계 이상이거나 다중 파일에 영향을 미치는 작업은 실제 코드 변경 전에 계획(Plan)을 제시하고 사용자 확인을 거칩니다.

---

### 2-3. 코드 작성 및 개발 규격 (Code Standards)
- **API 계약 준수**:
  - `POST /api/convert`: Request `{ text: string, target_audience: string }`, Response `{ converted_text: string, target_audience: string, original_text: string }`
  - `GET /health`: Response `{ status: "ok" }`
- **프론트엔드**: Vanilla HTML/CSS/JS를 사용하며, 지나치게 화려한 외부 프레임워크 도입을 자제하고 직관적이고 깔끔한 UX/UI를 제공합니다.
- **FastAPI**: Swagger UI(`/docs`)를 통한 API 확인이 가능하도록 Pydantic 스키마 및 라우터 구조를 정갈하게 작성합니다.

---

## 3. 작업 완료 체크리스트 (Definition of Done)

- [x] FastAPI 서버가 `uvicorn main:app`으로 정상 실행된다.
- [x] `/health` 및 `/docs` (Swagger UI) 엔드포인트가 정상 작동한다.
- [x] `POST /api/convert` 엔드포인트를 통해 Upstage `Solar-Pro3` 변환 결과가 올바르게 반환된다.
- [x] 프론트엔드에서 4가지 수신 대상(`boss`, `colleague`, `client`, `team`) 선택 및 변환/복사 기능이 동작한다.
- [x] `.env` 파일에 `UPSTAGE_API_KEY`가 설정되어 있으며, `.gitignore`에 추가되어 있다.

## 4. 실행 및 테스트 (Running & Testing)

### 4.1. 환경 설정
```bash
# uv를 사용한 가상환경 생성 및 의존성 설치
uv venv .venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate
pip install -r backend/requirements.txt
```

### 4.2. 백엔드 실행
```bash
cd backend
uvicorn main:app --reload --port 8000
```

### 4.3. 프론트엔드 확인
- `frontend/index.html`은 `http://localhost:8000` 으로 확인합니다. 
---

## 5. 보안 및 금지 사항 (Security & Restrictions)

- **API 키 보호**: `.env` 파일에 저장된 `UPSTAGE_API_KEY` 등이 코드에 노출되거나 커밋되지 않도록 주의합니다.
- **Git 조작**: `~/.gemini/AGENTS.md`에 명시된 Git 관련 금지 작업(강제 푸시, 히스토리 파괴 등)을 절대 수행하지 않습니다.
- **응답 언어**: 모든 설명과 주석은 **한국어**로 작성합니다.
---

### 6. @PRD_업무말투변환기.md 문서와 AGENTS.md 문서 항상 최신화 하기
* 모든 변경사항이 발생하면 (예를 들어 기능이나 요구사항이 변경 되거나, 화면명세가 변경되거나, Source Code가 변경 되거나 라이브러리 버전이 변경되면) 관련된 markdown 문서들도 반드시 업데이트 합니다. 
* 구현이 완료된 사항들은 `@PRD_업무말투변환기.md\2. 완료 체크리스트`에 모두 체크표시를 해서 완료 되었음을 반드시 표시하세요.
* `@PRD_업무말투변환기.md\8. 단계별 구현 순서` 에서도 단계별로 구현이 완료되면 체크표시를 해서 완료 되었음을 반드시 표시하세요.