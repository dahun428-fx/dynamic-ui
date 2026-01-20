/**
 * LLM 의도 분류 시스템
 */

export enum IntentType {
    CREATE_API = "create_api",           // "로그인 API 만들어줘"
    ADD_ENDPOINT = "add_endpoint",       // "회원가입 엔드포인트 추가해줘"
    MODIFY_ENDPOINT = "modify_endpoint", // "로그인 API에 2FA 추가해줘"
    ADD_SCHEMA = "add_schema",           // "User 스키마 정의해줘"
    INVALID = "invalid"                  // API 설계 외 요청
}

export interface IntentClassification {
    intent: IntentType;
    confidence: number;
    extractedInfo?: {
        apiName?: string;
        endpointPath?: string;
        method?: string;
        schemaName?: string;
        features?: string[];
    };
}

/**
 * 사용자 입력에서 의도 분류
 */
export function classifyIntent(userInput: string): IntentClassification {
    const input = userInput.toLowerCase();

    // API 설계 관련 키워드 체크
    const apiKeywords = ['api', '엔드포인트', 'endpoint', '설계', '스키마', 'schema'];
    const hasAPIKeyword = apiKeywords.some(keyword => input.includes(keyword));

    if (!hasAPIKeyword) {
        // 일반적인 API 관련 용어 체크
        const generalAPITerms = ['로그인', '회원가입', '인증', '사용자', '상품', '주문'];
        const hasGeneralTerm = generalAPITerms.some(term => input.includes(term));

        if (!hasGeneralTerm) {
            return {
                intent: IntentType.INVALID,
                confidence: 0.9
            };
        }
    }

    // CREATE_API 패턴
    const createPatterns = [
        /만들(어|고)/,
        /생성/,
        /설계.*해/,
        /^(.+)\s*api/i,
        /api.*만들/
    ];

    if (createPatterns.some(pattern => pattern.test(input))) {
        return {
            intent: IntentType.CREATE_API,
            confidence: 0.85,
            extractedInfo: {
                apiName: extractAPIName(userInput)
            }
        };
    }

    // ADD_ENDPOINT 패턴
    const addPatterns = [
        /추가/,
        /넣어/,
        /엔드포인트.*만들/,
        /새로운.*엔드포인트/
    ];

    if (addPatterns.some(pattern => pattern.test(input))) {
        return {
            intent: IntentType.ADD_ENDPOINT,
            confidence: 0.8,
            extractedInfo: {
                endpointPath: extractEndpointPath(userInput),
                method: extractHTTPMethod(userInput)
            }
        };
    }

    // MODIFY_ENDPOINT 패턴
    const modifyPatterns = [
        /수정/,
        /변경/,
        /업데이트/,
        /에.*추가/,
        /에.*넣어/
    ];

    if (modifyPatterns.some(pattern => pattern.test(input))) {
        return {
            intent: IntentType.MODIFY_ENDPOINT,
            confidence: 0.75,
            extractedInfo: {
                endpointPath: extractEndpointPath(userInput),
                features: extractFeatures(userInput)
            }
        };
    }

    // ADD_SCHEMA 패턴
    const schemaPatterns = [
        /스키마/,
        /schema/i,
        /모델.*정의/,
        /타입.*정의/
    ];

    if (schemaPatterns.some(pattern => pattern.test(input))) {
        return {
            intent: IntentType.ADD_SCHEMA,
            confidence: 0.8,
            extractedInfo: {
                schemaName: extractSchemaName(userInput)
            }
        };
    }

    // 기본값: CREATE_API (API 관련 키워드가 있으면)
    if (hasAPIKeyword) {
        return {
            intent: IntentType.CREATE_API,
            confidence: 0.6,
            extractedInfo: {
                apiName: extractAPIName(userInput)
            }
        };
    }

    return {
        intent: IntentType.INVALID,
        confidence: 0.7
    };
}

// Helper functions
function extractAPIName(input: string): string {
    const patterns = [
        /(.+?)\s*api/i,
        /(.+?)\s*설계/,
        /(.+?)\s*만들/
    ];

    for (const pattern of patterns) {
        const match = input.match(pattern);
        if (match && match[1]) {
            return match[1].trim();
        }
    }

    return '새 API';
}

function extractEndpointPath(input: string): string | undefined {
    const pathPattern = /\/[a-z0-9\-\/]+/i;
    const match = input.match(pathPattern);
    return match ? match[0] : undefined;
}

function extractHTTPMethod(input: string): string | undefined {
    const methods = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'];
    const inputUpper = input.toUpperCase();

    for (const method of methods) {
        if (inputUpper.includes(method)) {
            return method;
        }
    }

    // 한글 매핑
    if (input.includes('조회') || input.includes('가져')) return 'GET';
    if (input.includes('생성') || input.includes('등록')) return 'POST';
    if (input.includes('수정') || input.includes('업데이트')) return 'PATCH';
    if (input.includes('삭제')) return 'DELETE';

    return undefined;
}

function extractSchemaName(input: string): string | undefined {
    const pattern = /([A-Z][a-z]+)\s*스키마/;
    const match = input.match(pattern);
    return match ? match[1] : undefined;
}

function extractFeatures(input: string): string[] {
    const features: string[] = [];

    if (input.includes('2fa') || input.includes('이중 인증')) {
        features.push('two-factor authentication');
    }
    if (input.includes('페이지네이션') || input.includes('pagination')) {
        features.push('pagination');
    }
    if (input.includes('필터') || input.includes('filter')) {
        features.push('filtering');
    }
    if (input.includes('정렬') || input.includes('sort')) {
        features.push('sorting');
    }

    return features;
}
