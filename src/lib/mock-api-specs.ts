import { APISpecification } from './api-spec-types';

/**
 * 실무 REST API 표준 형식 Mock Data
 * Postman Collection 호환
 */

export const mockAuthAPISpec: APISpecification = {
    id: 'spec-login-api',
    title: '로그인 API',
    version: '1.0.0',
    baseUrl: 'https://api.example.com/v1',
    description: '사용자 로그인 REST API',

    endpoints: [
        {
            id: 'endpoint-login',
            method: 'POST',
            path: '/auth/login',
            summary: '사용자 로그인',
            description: '이메일과 비밀번호로 사용자 인증 후 JWT 토큰 발급',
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
                            description: '사용자 이메일'
                        },
                        password: {
                            type: 'string',
                            minLength: 8,
                            description: '비밀번호 (최소 8자)'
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
                    description: 'OK - 로그인 성공',
                    schema: {
                        type: 'object',
                        properties: {
                            success: { type: 'boolean' },
                            message: { type: 'string' },
                            data: {
                                type: 'object',
                                properties: {
                                    token: { type: 'string' },
                                    expiresIn: { type: 'integer' },
                                    user: {
                                        type: 'object',
                                        properties: {
                                            id: { type: 'string' },
                                            email: { type: 'string' },
                                            name: { type: 'string' }
                                        }
                                    }
                                }
                            },
                            timestamp: { type: 'string', format: 'date-time' }
                        }
                    },
                    example: {
                        success: true,
                        message: '로그인 성공',
                        data: {
                            token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
                            expiresIn: 3600,
                            user: {
                                id: 'user-123',
                                email: 'user@example.com',
                                name: '홍길동'
                            }
                        },
                        timestamp: '2026-01-20T12:00:00Z'
                    }
                },
                {
                    statusCode: 401,
                    description: 'Unauthorized - 인증 실패',
                    schema: {
                        type: 'object',
                        properties: {
                            success: { type: 'boolean' },
                            error: {
                                type: 'object',
                                properties: {
                                    code: { type: 'string' },
                                    message: { type: 'string' }
                                }
                            },
                            timestamp: { type: 'string', format: 'date-time' }
                        }
                    },
                    example: {
                        success: false,
                        error: {
                            code: 'INVALID_CREDENTIALS',
                            message: '이메일 또는 비밀번호가 올바르지 않습니다.'
                        },
                        timestamp: '2026-01-20T12:00:00Z'
                    }
                },
                {
                    statusCode: 400,
                    description: 'Bad Request - 요청 오류',
                    example: {
                        success: false,
                        error: {
                            code: 'VALIDATION_ERROR',
                            message: '요청 데이터가 유효하지 않습니다.',
                            details: [
                                {
                                    field: 'email',
                                    message: '유효한 이메일 주소를 입력해주세요.'
                                }
                            ]
                        },
                        timestamp: '2026-01-20T12:00:00Z'
                    }
                }
            ],

            examples: [
                {
                    name: '성공 케이스',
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
                            success: true,
                            message: '로그인 성공',
                            data: {
                                token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
                                expiresIn: 3600,
                                user: {
                                    id: 'user-123',
                                    email: 'user@example.com',
                                    name: '홍길동'
                                }
                            },
                            timestamp: '2026-01-20T12:00:00Z'
                        }
                    }
                },
                {
                    name: '실패 케이스 - 잘못된 비밀번호',
                    request: {
                        body: {
                            email: 'user@example.com',
                            password: 'wrongpassword'
                        }
                    },
                    response: {
                        statusCode: 401,
                        body: {
                            success: false,
                            error: {
                                code: 'INVALID_CREDENTIALS',
                                message: '이메일 또는 비밀번호가 올바르지 않습니다.'
                            },
                            timestamp: '2026-01-20T12:00:00Z'
                        }
                    }
                }
            ]
        }
    ],

    schemas: [
        {
            name: 'SuccessResponse',
            type: 'object',
            description: '성공 응답 표준 형식',
            properties: {
                success: { type: 'boolean', description: '성공 여부 (true)' },
                message: { type: 'string', description: '응답 메시지' },
                data: { type: 'object', description: '응답 데이터' },
                timestamp: { type: 'string', format: 'date-time', description: '응답 시각' }
            },
            required: ['success', 'message', 'data', 'timestamp'],
            example: {
                success: true,
                message: '요청 성공',
                data: {},
                timestamp: '2026-01-20T12:00:00Z'
            }
        },
        {
            name: 'ErrorResponse',
            type: 'object',
            description: '에러 응답 표준 형식',
            properties: {
                success: { type: 'boolean', description: '성공 여부 (false)' },
                error: {
                    type: 'object',
                    properties: {
                        code: { type: 'string', description: '에러 코드' },
                        message: { type: 'string', description: '에러 메시지' },
                        details: { type: 'array', description: '상세 에러 정보 (선택)' }
                    }
                },
                timestamp: { type: 'string', format: 'date-time' }
            },
            required: ['success', 'error', 'timestamp'],
            example: {
                success: false,
                error: {
                    code: 'ERROR_CODE',
                    message: '에러 메시지'
                },
                timestamp: '2026-01-20T12:00:00Z'
            }
        },
        {
            name: 'User',
            type: 'object',
            description: '사용자 엔티티',
            properties: {
                id: { type: 'string' },
                email: { type: 'string', format: 'email' },
                name: { type: 'string' },
                createdAt: { type: 'string', format: 'date-time' },
                updatedAt: { type: 'string', format: 'date-time' }
            },
            required: ['id', 'email', 'name'],
            example: {
                id: 'user-123',
                email: 'user@example.com',
                name: '홍길동',
                createdAt: '2026-01-01T00:00:00Z',
                updatedAt: '2026-01-20T12:00:00Z'
            }
        }
    ],

    metadata: {
        createdAt: '2026-01-20T12:00:00Z',
        updatedAt: '2026-01-20T12:00:00Z',
        author: 'API Designer'
    }
};
