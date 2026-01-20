---
name: fastapi-design-principles
description: FastAPI API design principles to build high-performance, auto-documented APIs with Python type hints and async support.
---

# FastAPI API Design Principles

FastAPI 기반 REST API 설계 가이드 - 타입 힌트, 자동 문서화, 비동기 처리를 활용한 고성능 API 개발

## FastAPI 핵심 개념

### 1. Pydantic Models (데이터 검증)

```python
from pydantic import BaseModel, Field, EmailStr
from typing import Optional
from datetime import datetime

class UserBase(BaseModel):
    email: EmailStr
    name: str = Field(..., min_length=2, max_length=50)
    
class UserCreate(UserBase):
    password: str = Field(..., min_length=8)
    
class UserResponse(UserBase):
    id: str
    created_at: datetime
    
    class Config:
        from_attributes = True
```

### 2. Path Operations (라우트 정의)

```python
from fastapi import FastAPI, HTTPException, status, Depends
from typing import List

app = FastAPI(
    title="사용자 인증 API",
    version="1.0.0",
    description="사용자 인증 및 권한 관리 API"
)

@app.post(
    "/auth/login",
    response_model=AuthResponse,
    status_code=status.HTTP_200_OK,
    summary="사용자 로그인",
    description="이메일과 비밀번호로 사용자 인증 후 JWT 토큰 발급",
    tags=["auth"]
)
async def login(credentials: LoginRequest):
    """
    사용자 로그인
    
    - **email**: 사용자 이메일
    - **password**: 사용자 비밀번호
    
    Returns:
        AuthResponse: JWT 토큰과 사용자 정보
    """
    # 로직 구현
    pass
```

### 3. Response Models & Status Codes

```python
from fastapi import status
from fastapi.responses import JSONResponse

# 성공 응답
@app.post("/users", status_code=status.HTTP_201_CREATED)
async def create_user(user: UserCreate) -> UserResponse:
    pass

# 에러 응답
@app.get("/users/{user_id}")
async def get_user(user_id: str):
    user = await fetch_user(user_id)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={
                "error": "NotFound",
                "message": f"User {user_id} not found"
            }
        )
    return user
```

## FastAPI 베스트 프랙티스

### 1. 라우터 구조화

```python
from fastapi import APIRouter

# auth.py
auth_router = APIRouter(prefix="/auth", tags=["auth"])

@auth_router.post("/login", response_model=AuthResponse)
async def login(credentials: LoginRequest):
    pass

@auth_router.post("/signup", response_model=UserResponse)
async def signup(user: UserCreate):
    pass

# main.py
app = FastAPI()
app.include_router(auth_router, prefix="/api/v1")
```

### 2. Dependency Injection

```python
from fastapi import Depends, Header, HTTPException

async def get_current_user(
    authorization: str = Header(..., description="Bearer token")
) -> User:
    if not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Invalid token")
    token = authorization.split(" ")[1]
    user = await verify_token(token)
    return user

@app.get("/users/me", response_model=UserResponse)
async def get_my_profile(
    current_user: User = Depends(get_current_user)
):
    return current_user
```

### 3. Request Validation

```python
from pydantic import BaseModel, Field, validator
from typing import Optional

class LoginRequest(BaseModel):
    email: EmailStr = Field(..., description="사용자 이메일")
    password: str = Field(..., min_length=8, description="비밀번호")
    
    @validator('password')
    def validate_password(cls, v):
        if not any(c.isupper() for c in v):
            raise ValueError('비밀번호는 대문자를 포함해야 합니다')
        return v

class PaginationParams(BaseModel):
    page: int = Field(1, ge=1, description="페이지 번호")
    page_size: int = Field(20, ge=1, le=100, description="페이지당 항목 수")
```

### 4. Response Models

```python
from typing import List, Generic, TypeVar
from pydantic import BaseModel

T = TypeVar('T')

class PaginatedResponse(BaseModel, Generic[T]):
    items: List[T]
    total: int
    page: int
    page_size: int
    
    @property
    def pages(self) -> int:
        return (self.total + self.page_size - 1) // self.page_size

@app.get("/users", response_model=PaginatedResponse[UserResponse])
async def list_users(
    page: int = 1,
    page_size: int = 20
):
    users = await fetch_users(page, page_size)
    total = await count_users()
    return PaginatedResponse(
        items=users,
        total=total,
        page=page,
        page_size=page_size
    )
```

### 5. Error Handling

```python
from fastapi import HTTPException, status
from fastapi.responses import JSONResponse
from pydantic import BaseModel

class ErrorResponse(BaseModel):
    error: str
    message: str
    details: Optional[dict] = None

@app.exception_handler(HTTPException)
async def http_exception_handler(request, exc):
    return JSONResponse(
        status_code=exc.status_code,
        content=ErrorResponse(
            error=exc.__class__.__name__,
            message=str(exc.detail),
        ).dict()
    )
```

## 완전한 FastAPI 예시

```python
from fastapi import FastAPI, HTTPException, status, Depends
from pydantic import BaseModel, EmailStr, Field
from typing import List, Optional
from datetime import datetime

# ============================================
# Pydantic Models
# ============================================

class UserBase(BaseModel):
    email: EmailStr
    name: str = Field(..., min_length=2, max_length=50)

class UserCreate(UserBase):
    password: str = Field(..., min_length=8)

class UserResponse(UserBase):
    id: str
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class AuthResponse(BaseModel):
    token: str
    expires_in: int
    user: UserResponse

# ============================================
# FastAPI App
# ============================================

app = FastAPI(
    title="사용자 인증 API",
    version="1.0.0",
    description="사용자 인증 및 권한 관리를 위한 RESTful API"
)

# ============================================
# Endpoints
# ============================================

@app.post(
    "/api/v1/auth/login",
    response_model=AuthResponse,
    status_code=status.HTTP_200_OK,
    summary="사용자 로그인",
    description="이메일과 비밀번호로 사용자 인증 후 JWT 토큰 발급",
    tags=["auth"],
    responses={
        200: {
            "description": "로그인 성공",
            "content": {
                "application/json": {
                    "example": {
                        "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
                        "expires_in": 3600,
                        "user": {
                            "id": "user-123",
                            "email": "user@example.com",
                            "name": "홍길동",
                            "created_at": "2026-01-20T12:00:00Z",
                            "updated_at": "2026-01-20T12:00:00Z"
                        }
                    }
                }
            }
        },
        401: {"description": "인증 실패"},
        422: {"description": "유효성 검증 실패"}
    }
)
async def login(credentials: LoginRequest):
    """
    사용자 로그인
    
    이메일과 비밀번호로 사용자를 인증하고 JWT 토큰을 발급합니다.
    
    - **email**: 사용자 이메일 주소
    - **password**: 사용자 비밀번호 (최소 8자)
    """
    # 구현 로직
    pass

@app.post(
    "/api/v1/auth/signup",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED,
    summary="사용자 회원가입",
    tags=["auth"],
    responses={
        201: {"description": "회원가입 성공"},
        409: {"description": "이미 존재하는 이메일"},
        422: {"description": "유효성 검증 실패"}
    }
)
async def signup(user: UserCreate):
    """사용자 회원가입"""
    pass

@app.get(
    "/api/v1/users/me",
    response_model=UserResponse,
    summary="내 정보 조회",
    tags=["users"],
    responses={
        200: {"description": "조회 성공"},
        401: {"description": "인증되지 않음"}
    }
)
async def get_my_profile(
    current_user: User = Depends(get_current_user)
):
    """현재 로그인한 사용자의 정보 조회"""
    return current_user
```

## FastAPI 자동 문서화

FastAPI는 자동으로 다음을 생성합니다:

- **Swagger UI**: `/docs`
- **ReDoc**: `/redoc`
- **OpenAPI JSON**: `/openapi.json`

## 주요 차이점 (REST vs FastAPI)

| 항목 | 일반 REST | FastAPI |
|------|-----------|---------|
| 타입 검증 | 수동 | 자동 (Pydantic) |
| 문서화 | 수동 | 자동 (OpenAPI) |
| 비동기 | 선택 | 기본 지원 |
| 성능 | 보통 | 매우 빠름 |
| 의존성 주입 | 수동 | Depends() |

## 권장 구조

```
app/
├── main.py              # FastAPI 앱
├── models/
│   ├── user.py         # Pydantic models
│   └── auth.py
├── routers/
│   ├── auth.py         # 라우터
│   └── users.py
├── dependencies.py      # 공통 의존성
└── schemas/            # Response schemas
```