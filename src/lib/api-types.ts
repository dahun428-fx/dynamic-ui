/**
 * API Endpoint 데이터 타입
 */
export interface APIEndpoint {
    id: string;
    method: "GET" | "POST" | "PUT" | "DELETE" | "PATCH";
    path: string;
    summary: string;
    description?: string;
    tags?: string[];
    requestSchema?: any; // JSON Schema
    responseSchema?: any; // JSON Schema
}

/**
 * Mock API Endpoints (테스트용)
 */
export const mockEndpoints: APIEndpoint[] = [
    {
        id: "signup",
        method: "POST",
        path: "/auth/signup",
        summary: "사용자 회원가입",
        description: "새로운 사용자 계정을 생성합니다.",
        tags: ["auth"],
        requestSchema: {
            type: "object",
            properties: {
                email: { type: "string", format: "email" },
                password: { type: "string", minLength: 8 },
                name: { type: "string" }
            },
            required: ["email", "password"]
        },
        responseSchema: {
            type: "object",
            properties: {
                id: { type: "string" },
                email: { type: "string" },
                token: { type: "string" }
            }
        }
    },
    {
        id: "login",
        method: "POST",
        path: "/auth/login",
        summary: "로그인",
        description: "사용자 인증 후 토큰을 발급합니다.",
        tags: ["auth"],
        requestSchema: {
            type: "object",
            properties: {
                email: { type: "string", format: "email" },
                password: { type: "string" }
            },
            required: ["email", "password"]
        },
        responseSchema: {
            type: "object",
            properties: {
                token: { type: "string" },
                expiresIn: { type: "number" }
            }
        }
    },
    {
        id: "getUser",
        method: "GET",
        path: "/users/me",
        summary: "내 정보 조회",
        description: "현재 로그인한 사용자의 정보를 조회합니다.",
        tags: ["users"],
        responseSchema: {
            type: "object",
            properties: {
                id: { type: "string" },
                email: { type: "string" },
                name: { type: "string" },
                createdAt: { type: "string", format: "date-time" }
            }
        }
    }
];
