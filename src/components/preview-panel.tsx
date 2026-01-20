import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { APIEndpoint, mockEndpoints } from '@/lib/api-types';
import { useUIStore } from '@/store/ui-store';
import { useState, useEffect } from 'react';

export function PreviewPanel() {
    const { currentPlan } = useUIStore();
    const endpointId = currentPlan?.focus?.componentId;

    const [endpoint, setEndpoint] = useState<APIEndpoint | null>(null);

    useEffect(() => {
        if (endpointId) {
            const found = mockEndpoints.find(e => e.id === endpointId);
            if (found) {
                setEndpoint(found);
            }
        }
    }, [endpointId]);

    if (!endpoint) {
        return (
            <Card>
                <CardContent className="p-6 text-center text-muted-foreground">
                    엔드포인트를 선택하세요
                </CardContent>
            </Card>
        );
    }

    // Mock request/response examples
    const mockRequest = endpoint.requestSchema ? generateMockData(endpoint.requestSchema) : null;
    const mockResponse = endpoint.responseSchema ? generateMockData(endpoint.responseSchema) : null;

    return (
        <Card>
            <CardHeader>
                <CardTitle>👁️ Preview</CardTitle>
                <CardDescription>
                    요청/응답 미리보기
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                {/* Request Preview */}
                {mockRequest && (
                    <div>
                        <div className="flex items-center justify-between mb-2">
                            <h4 className="text-sm font-semibold text-gray-700">Request</h4>
                            <span className="text-xs text-gray-500">
                                {endpoint.method} {endpoint.path}
                            </span>
                        </div>
                        <pre className="p-3 bg-gray-900 text-green-400 rounded-md text-xs overflow-auto max-h-60 font-mono">
                            {JSON.stringify(mockRequest, null, 2)}
                        </pre>
                    </div>
                )}

                {/* Response Preview */}
                {mockResponse && (
                    <div>
                        <div className="flex items-center justify-between mb-2">
                            <h4 className="text-sm font-semibold text-gray-700">Response</h4>
                            <span className="text-xs px-2 py-1 bg-green-100 text-green-800 rounded">
                                200 OK
                            </span>
                        </div>
                        <pre className="p-3 bg-gray-900 text-blue-400 rounded-md text-xs overflow-auto max-h-60 font-mono">
                            {JSON.stringify(mockResponse, null, 2)}
                        </pre>
                    </div>
                )}

                {/* cURL Command */}
                <div>
                    <h4 className="text-sm font-semibold text-gray-700 mb-2">cURL Command</h4>
                    <pre className="p-3 bg-gray-100 rounded-md text-xs overflow-auto font-mono">
                        {`curl -X ${endpoint.method} \\
  https://api.example.com${endpoint.path} \\
  -H "Content-Type: application/json" \\${mockRequest ? `\n  -d '${JSON.stringify(mockRequest)}'` : ''}`}
                    </pre>
                </div>
            </CardContent>
        </Card>
    );
}

/**
 * JSON Schema로부터 Mock 데이터 생성
 */
function generateMockData(schema: any): any {
    if (!schema || !schema.properties) return null;

    const mock: any = {};

    for (const [key, prop] of Object.entries(schema.properties as Record<string, any>)) {
        switch (prop.type) {
            case 'string':
                if (prop.format === 'email') {
                    mock[key] = 'user@example.com';
                } else if (prop.format === 'date-time') {
                    mock[key] = new Date().toISOString();
                } else {
                    mock[key] = `example_${key}`;
                }
                break;
            case 'number':
            case 'integer':
                mock[key] = 12345;
                break;
            case 'boolean':
                mock[key] = true;
                break;
            case 'array':
                mock[key] = [];
                break;
            case 'object':
                mock[key] = {};
                break;
            default:
                mock[key] = null;
        }
    }

    return mock;
}
