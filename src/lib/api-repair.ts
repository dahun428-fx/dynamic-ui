import { APISpecification } from '@/lib/api-spec-types';

/**
 * LLM이 생성한 API 스펙을 수정합니다.
 */
export function repairAPISpec(data: any): APISpecification {
    // Python 타입을 JSON Schema 타입으로 변환
    const pythonToJsonType = (pythonType: string): any => {
        const typeMap: Record<string, any> = {
            'str': { type: 'string' },
            'int': { type: 'integer' },
            'float': { type: 'number' },
            'bool': { type: 'boolean' },
            'datetime': { type: 'string', format: 'date-time' },
            'uuid.UUID': { type: 'string', format: 'uuid' },
            'UUID': { type: 'string', format: 'uuid' },
            'list': { type: 'array' },
            'dict': { type: 'object' }
        };
        return typeMap[pythonType] || { type: 'string', description: pythonType };
    };

    // 기본 구조 보장
    const repaired: any = {
        id: data.id || `spec-${Date.now()}`,
        title: data.title || 'Untitled API',
        version: data.version || '1.0.0',
        baseUrl: data.baseUrl || '/api/v1',
        description: data.description || '',
        endpoints: [],
        schemas: [],
        metadata: data.metadata || {
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            author: 'API Designer'
        }
    };

    // Endpoints 수정
    if (Array.isArray(data.endpoints)) {
        repaired.endpoints = data.endpoints.map((endpoint: any) => ({
            id: endpoint.id || `endpoint-${Date.now()}`,
            method: endpoint.method || 'GET',
            path: endpoint.path || '/',
            summary: endpoint.summary || '',
            description: endpoint.description || '',
            tags: Array.isArray(endpoint.tags) ? endpoint.tags : [],
            parameters: Array.isArray(endpoint.parameters) ? endpoint.parameters : undefined,
            requestBody: endpoint.requestBody ? {
                required: endpoint.requestBody.required ?? true,
                contentType: endpoint.requestBody.contentType || 'application/json',
                description: endpoint.requestBody.description,
                // schema가 문자열이면 참조로 처리
                schema: typeof endpoint.requestBody.schema === 'string'
                    ? { type: 'object', description: `See ${endpoint.requestBody.schema} schema` }
                    : (endpoint.requestBody.schema || { type: 'object' }),
                example: endpoint.requestBody.example || {
                    // 기본 예시 생성
                    field: 'value'
                }
            } : undefined,
            responses: Array.isArray(endpoint.responses) ? endpoint.responses.map((res: any) => {
                const response: any = {
                    statusCode: res.statusCode || 200,
                    description: res.description || '',
                };

                // schema가 문자열이면 제거 (참조는 지원 안 함)
                if (res.schema && typeof res.schema !== 'string') {
                    // items가 배열이면 첫 번째 요소만 사용
                    if (res.schema.items && Array.isArray(res.schema.items)) {
                        res.schema.items = res.schema.items[0] || { type: 'object' };
                    }
                    response.schema = res.schema;
                }

                // example 추가 (없으면 기본값 생성)
                if (res.example) {
                    response.example = res.example;
                } else if (res.statusCode >= 200 && res.statusCode < 300) {
                    // 성공 응답 기본 예시
                    response.example = {
                        success: true,
                        message: '요청 성공',
                        data: {},
                        timestamp: new Date().toISOString()
                    };
                } else {
                    // 에러 응답 기본 예시
                    response.example = {
                        success: false,
                        error: {
                            code: 'ERROR',
                            message: res.description || '에러 발생'
                        },
                        timestamp: new Date().toISOString()
                    };
                }

                return response;
            }) : [],
            examples: endpoint.examples
        }));
    }

    // Schemas 수정
    if (Array.isArray(data.schemas)) {
        repaired.schemas = data.schemas.map((schema: any) => {
            const repairedSchema: any = {
                name: schema.name || 'UnnamedSchema',
                type: schema.type || 'object',
                description: schema.description,
                required: Array.isArray(schema.required) ? schema.required : undefined,
                example: schema.example
            };

            // properties 처리
            if (schema.properties) {
                if (typeof schema.properties === 'string') {
                    // 문자열이면 파싱 시도
                    try {
                        repairedSchema.properties = JSON.parse(schema.properties);
                    } catch {
                        repairedSchema.properties = { value: { type: 'string' } };
                    }
                } else if (typeof schema.properties === 'object') {
                    // properties의 각 값 처리
                    const props: any = {};
                    for (const [key, value] of Object.entries(schema.properties)) {
                        if (typeof value === 'string') {
                            // Python 타입 문자열이면 변환
                            if (value.includes('.') || ['str', 'int', 'float', 'bool', 'datetime', 'UUID'].includes(value)) {
                                props[key] = pythonToJsonType(value);
                            } else {
                                // JSON 파싱 시도
                                try {
                                    props[key] = JSON.parse(value);
                                } catch {
                                    props[key] = { type: 'string', description: value };
                                }
                            }
                        } else {
                            props[key] = value;
                        }
                    }
                    repairedSchema.properties = props;
                }
            }

            return repairedSchema;
        });
    }

    return repaired as APISpecification;
}
