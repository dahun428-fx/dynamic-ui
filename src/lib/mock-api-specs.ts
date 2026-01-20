import { APISpecification } from './api-spec-types';

/**
 * Mock API 설계서 데이터
 * 실제 REST API 베스트 프랙티스를 따르는 예시
 */

export const mockAuthAPISpec: APISpecification = {
    id: 'spec-auth-api',
    title: '사용자 인증 API',
    version: '1.0.0',
    baseUrl: '/api/v1',
    description: '사용자 인증 및 권한 관리를 위한 RESTful API',

    endpoints: [
        {
            id: 'endpoint-login',
            method: 'POST',
            path: '/auth/login',
            summary: '사용자 로그인',
            description: '이메일과 비밀번호를 사용하여 사용자 인증 후 JWT 토큰을 발급합니다.',
            tags: ['auth'],

            requestBody: {
                required: true,
                contentType: 'application/json',
                description: '로그인 자격 증명',
                schema: {
                    type: 'object',
                    properties: {
                        email: {
                            type: 'string',
                            format: 'email',
                            description: '사용자 이메일 주소',
                            example: 'user@example.com'
                        },
                        password: {
                            type: 'string',
                            minLength: 8,
                            description: '사용자 비밀번호 (최소 8자)',
                            example: 'SecurePass123!'
                        }
                    },
                    required: ['email', 'password']
                },
                example: {
                    email: 'user@example.com',
                    password: 'SecurePass123!'
                }
            },

            responses: [
                {
                    statusCode: 200,
                    description: '로그인 성공',
                    schema: {
                        type: 'object',
                        properties: {
                            token: {
                                type: 'string',
                                description: 'JWT 액세스 토큰',
                                example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
                            },
                            expiresIn: {
                                type: 'integer',
                                description: '토큰 만료 시간 (초)',
                                example: 3600
                            },
                            user: {
                                type: 'object',
                                properties: {
                                    id: { type: 'string', example: 'user-123' },
                                    email: { type: 'string', example: 'user@example.com' },
                                    name: { type: 'string', example: '홍길동' }
                                }
                            }
                        }
                    },
                    example: {
                        token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
                        expiresIn: 3600,
                        user: {
                            id: 'user-123',
                            email: 'user@example.com',
                            name: '홍길동'
                        }
                    }
                },
                {
                    statusCode: 401,
                    description: '인증 실패 - 잘못된 자격 증명',
                    schema: {
                        type: 'object',
                        properties: {
                            error: { type: 'string', example: 'Unauthorized' },
                            message: { type: 'string', example: '이메일 또는 비밀번호가 올바르지 않습니다.' }
                        }
                    },
                    example: {
                        error: 'Unauthorized',
                        message: '이메일 또는 비밀번호가 올바르지 않습니다.'
                    }
                },
                {
                    statusCode: 422,
                    description: '유효성 검증 실패',
                    schema: {
                        type: 'object',
                        properties: {
                            error: { type: 'string', example: 'ValidationError' },
                            message: { type: 'string', example: '요청 데이터가 유효하지 않습니다.' },
                            details: {
                                type: 'array',
                                items: {
                                    type: 'object',
                                    properties: {
                                        field: { type: 'string', example: 'email' },
                                        message: { type: 'string', example: '유효한 이메일 주소를 입력해주세요.' }
                                    }
                                }
                            }
                        }
                    }
                }
            ],

            examples: [
                {
                    name: '성공적인 로그인',
                    description: '올바른 자격 증명으로 로그인',
                    request: {
                        body: {
                            email: 'user@example.com',
                            password: 'SecurePass123!'
                        }
                    },
                    response: {
                        statusCode: 200,
                        body: {
                            token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
                            expiresIn: 3600,
                            user: {
                                id: 'user-123',
                                email: 'user@example.com',
                                name: '홍길동'
                            }
                        }
                    }
                }
            ]
        },

        {
            id: 'endpoint-signup',
            method: 'POST',
            path: '/auth/signup',
            summary: '사용자 회원가입',
            description: '새로운 사용자 계정을 생성합니다.',
            tags: ['auth'],

            requestBody: {
                required: true,
                contentType: 'application/json',
                schema: {
                    type: 'object',
                    properties: {
                        email: {
                            type: 'string',
                            format: 'email',
                            description: '사용자 이메일 주소'
                        },
                        password: {
                            type: 'string',
                            minLength: 8,
                            description: '비밀번호 (최소 8자, 영문/숫자/특수문자 포함)'
                        },
                        name: {
                            type: 'string',
                            minLength: 2,
                            maxLength: 50,
                            description: '사용자 이름'
                        }
                    },
                    required: ['email', 'password', 'name']
                },
                example: {
                    email: 'newuser@example.com',
                    password: 'SecurePass123!',
                    name: '김철수'
                }
            },

            responses: [
                {
                    statusCode: 201,
                    description: '회원가입 성공',
                    schema: {
                        type: 'object',
                        properties: {
                            id: { type: 'string' },
                            email: { type: 'string' },
                            name: { type: 'string' },
                            createdAt: { type: 'string', format: 'date-time' }
                        }
                    },
                    example: {
                        id: 'user-456',
                        email: 'newuser@example.com',
                        name: '김철수',
                        createdAt: '2026-01-20T12:00:00Z'
                    }
                },
                {
                    statusCode: 409,
                    description: '이미 존재하는 이메일',
                    schema: {
                        type: 'object',
                        properties: {
                            error: { type: 'string', example: 'Conflict' },
                            message: { type: 'string', example: '이미 사용 중인 이메일입니다.' }
                        }
                    }
                }
            ]
        },

        {
            id: 'endpoint-get-user',
            method: 'GET',
            path: '/users/me',
            summary: '내 정보 조회',
            description: '현재 로그인한 사용자의 정보를 조회합니다.',
            tags: ['users'],

            parameters: [
                {
                    name: 'Authorization',
                    in: 'header',
                    required: true,
                    schema: {
                        type: 'string',
                        pattern: '^Bearer .+',
                        description: 'JWT 토큰'
                    },
                    description: 'Bearer 토큰',
                    example: 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
                }
            ],

            responses: [
                {
                    statusCode: 200,
                    description: '사용자 정보 조회 성공',
                    schema: {
                        type: 'object',
                        properties: {
                            id: { type: 'string' },
                            email: { type: 'string' },
                            name: { type: 'string' },
                            createdAt: { type: 'string', format: 'date-time' },
                            updatedAt: { type: 'string', format: 'date-time' }
                        }
                    },
                    example: {
                        id: 'user-123',
                        email: 'user@example.com',
                        name: '홍길동',
                        createdAt: '2026-01-01T00:00:00Z',
                        updatedAt: '2026-01-20T12:00:00Z'
                    }
                },
                {
                    statusCode: 401,
                    description: '인증되지 않음',
                    schema: {
                        type: 'object',
                        properties: {
                            error: { type: 'string', example: 'Unauthorized' },
                            message: { type: 'string', example: '유효한 토큰이 필요합니다.' }
                        }
                    }
                }
            ]
        }
    ],

    schemas: [
        {
            name: 'User',
            type: 'object',
            description: '사용자 엔티티',
            properties: {
                id: {
                    type: 'string',
                    description: '사용자 고유 ID'
                },
                email: {
                    type: 'string',
                    format: 'email',
                    description: '이메일 주소'
                },
                name: {
                    type: 'string',
                    description: '사용자 이름'
                },
                createdAt: {
                    type: 'string',
                    format: 'date-time',
                    description: '생성 일시'
                },
                updatedAt: {
                    type: 'string',
                    format: 'date-time',
                    description: '수정 일시'
                }
            },
            required: ['id', 'email', 'name'],
            example: {
                id: 'user-123',
                email: 'user@example.com',
                name: '홍길동',
                createdAt: '2026-01-01T00:00:00Z',
                updatedAt: '2026-01-20T12:00:00Z'
            }
        },
        {
            name: 'LoginRequest',
            type: 'object',
            description: '로그인 요청 데이터',
            properties: {
                email: {
                    type: 'string',
                    format: 'email'
                },
                password: {
                    type: 'string',
                    minLength: 8
                }
            },
            required: ['email', 'password']
        },
        {
            name: 'AuthResponse',
            type: 'object',
            description: '인증 응답 데이터',
            properties: {
                token: {
                    type: 'string',
                    description: 'JWT 액세스 토큰'
                },
                expiresIn: {
                    type: 'integer',
                    description: '토큰 만료 시간 (초)'
                },
                user: {
                    type: 'object',
                    description: '사용자 정보'
                }
            },
            required: ['token', 'expiresIn', 'user']
        }
    ],

    metadata: {
        createdAt: '2026-01-20T12:00:00Z',
        updatedAt: '2026-01-20T12:00:00Z',
        author: 'API Designer'
    }
};

// 추가 Mock 데이터 (간단한 예시)
export const mockProductAPISpec: APISpecification = {
    id: 'spec-product-api',
    title: '상품 관리 API',
    version: '1.0.0',
    baseUrl: '/api/v1',
    description: '상품 CRUD 작업을 위한 RESTful API',

    endpoints: [
        {
            id: 'endpoint-list-products',
            method: 'GET',
            path: '/products',
            summary: '상품 목록 조회',
            description: '페이지네이션을 지원하는 상품 목록 조회',
            tags: ['products'],

            parameters: [
                {
                    name: 'page',
                    in: 'query',
                    required: false,
                    schema: { type: 'integer', minimum: 1 },
                    description: '페이지 번호',
                    example: 1
                },
                {
                    name: 'pageSize',
                    in: 'query',
                    required: false,
                    schema: { type: 'integer', minimum: 1, maximum: 100 },
                    description: '페이지당 항목 수',
                    example: 20
                }
            ],

            responses: [
                {
                    statusCode: 200,
                    description: '상품 목록 조회 성공',
                    schema: {
                        type: 'object',
                        properties: {
                            items: { type: 'array', items: { type: 'object' } },
                            total: { type: 'integer' },
                            page: { type: 'integer' },
                            pageSize: { type: 'integer' }
                        }
                    }
                }
            ]
        }
    ],

    schemas: [],

    metadata: {
        createdAt: '2026-01-20T12:00:00Z',
        updatedAt: '2026-01-20T12:00:00Z'
    }
};

// Mock 데이터 목록
export const mockAPISpecs = {
    'auth': mockAuthAPISpec,
    'product': mockProductAPISpec
};
