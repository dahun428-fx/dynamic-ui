import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { useAPISpecStore } from '@/store/api-spec-store';
import { Badge } from './ui/badge';
import { useState } from 'react';
import { ChevronDown, ChevronRight, Copy, Check } from 'lucide-react';

export function APISpecificationView() {
    const { currentSpec } = useAPISpecStore();
    const [expandedEndpoints, setExpandedEndpoints] = useState<Set<string>>(new Set());
    const [copiedId, setCopiedId] = useState<string | null>(null);

    const copyToClipboard = (text: string, id: string) => {
        navigator.clipboard.writeText(text);
        setCopiedId(id);
        setTimeout(() => setCopiedId(null), 2000);
    };

    if (!currentSpec) {
        return (
            <div className="flex items-center justify-center h-96 text-muted-foreground">
                <div className="text-center">
                    <p className="text-lg">API 설계서가 없습니다</p>
                    <p className="text-sm mt-2">왼쪽 채팅에서 "로그인 API 만들어줘"라고 입력해보세요</p>
                </div>
            </div>
        );
    }

    const toggleEndpoint = (endpointId: string) => {
        setExpandedEndpoints(prev => {
            const next = new Set(prev);
            if (next.has(endpointId)) {
                next.delete(endpointId);
            } else {
                next.add(endpointId);
            }
            return next;
        });
    };

    const getMethodColor = (method: string) => {
        const colors = {
            GET: "bg-blue-500",
            POST: "bg-green-500",
            PUT: "bg-orange-500",
            PATCH: "bg-purple-500",
            DELETE: "bg-red-500"
        };
        return colors[method as keyof typeof colors] || "bg-gray-500";
    };

    const getStatusColor = (statusCode: number) => {
        if (statusCode >= 200 && statusCode < 300) return 'bg-green-100 text-green-800 border-green-300';
        if (statusCode >= 400 && statusCode < 500) return 'bg-orange-100 text-orange-800 border-orange-300';
        if (statusCode >= 500) return 'bg-red-100 text-red-800 border-red-300';
        return 'bg-gray-100 text-gray-800 border-gray-300';
    };

    const getStatusText = (statusCode: number) => {
        const statusTexts: Record<number, string> = {
            200: 'OK',
            201: 'Created',
            204: 'No Content',
            400: 'Bad Request',
            401: 'Unauthorized',
            403: 'Forbidden',
            404: 'Not Found',
            409: 'Conflict',
            422: 'Unprocessable Entity',
            500: 'Internal Server Error'
        };
        return statusTexts[statusCode] || 'Unknown';
    };

    return (
        <div className="space-y-6">
            {/* Header Card */}
            <Card className="border-2 border-primary/20">
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <div>
                            <CardTitle className="text-3xl">{currentSpec.title}</CardTitle>
                            <p className="text-muted-foreground mt-2">{currentSpec.description}</p>
                        </div>
                        <div className="text-right">
                            <Badge variant="outline" className="text-lg px-4 py-1">
                                v{currentSpec.version}
                            </Badge>
                            <p className="text-sm text-muted-foreground mt-2">
                                Base URL: <code className="bg-muted px-2 py-1 rounded">{currentSpec.baseUrl}</code>
                            </p>
                        </div>
                    </div>
                </CardHeader>
            </Card>

            {/* Endpoints */}
            <div className="space-y-4">
                <h2 className="text-2xl font-bold">API Endpoints</h2>
                {currentSpec.endpoints.map((endpoint) => {
                    const isExpanded = expandedEndpoints.has(endpoint.id);

                    return (
                        <Card key={endpoint.id} className="overflow-hidden">
                            <button
                                onClick={() => toggleEndpoint(endpoint.id)}
                                className="w-full text-left"
                            >
                                <CardHeader className="hover:bg-muted/50 transition-colors">
                                    <div className="flex items-center gap-4">
                                        {isExpanded ? (
                                            <ChevronDown className="w-5 h-5 text-gray-500" />
                                        ) : (
                                            <ChevronRight className="w-5 h-5 text-gray-500" />
                                        )}
                                        <Badge className={`${getMethodColor(endpoint.method)} text-white px-3 py-1`}>
                                            {endpoint.method}
                                        </Badge>
                                        <code className="text-lg font-mono font-semibold flex-1">
                                            {currentSpec.baseUrl}{endpoint.path}
                                        </code>
                                        <div className="flex gap-2">
                                            {endpoint.tags.map(tag => (
                                                <Badge key={tag} variant="outline">{tag}</Badge>
                                            ))}
                                        </div>
                                    </div>
                                    <p className="text-muted-foreground mt-2 ml-9">{endpoint.summary}</p>
                                </CardHeader>
                            </button>

                            {isExpanded && (
                                <CardContent className="border-t bg-muted/20">
                                    <div className="space-y-6 pt-4">
                                        {/* Description */}
                                        {endpoint.description && (
                                            <div>
                                                <h4 className="font-semibold mb-2">설명</h4>
                                                <p className="text-sm text-gray-700">{endpoint.description}</p>
                                            </div>
                                        )}

                                        {/* Parameters */}
                                        {endpoint.parameters && endpoint.parameters.length > 0 && (
                                            <div>
                                                <h4 className="font-semibold mb-2">Parameters</h4>
                                                <div className="space-y-2">
                                                    {endpoint.parameters.map((param, idx) => (
                                                        <div key={idx} className="bg-white p-3 rounded border">
                                                            <div className="flex items-center gap-2">
                                                                <code className="text-sm font-semibold text-blue-600">{param.name}</code>
                                                                <Badge variant="secondary" className="text-xs">{param.in}</Badge>
                                                                {param.required && <Badge variant="destructive" className="text-xs">required</Badge>}
                                                            </div>
                                                            {param.description && (
                                                                <p className="text-xs text-gray-600 mt-1">{param.description}</p>
                                                            )}
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        {/* Request Body */}
                                        {endpoint.requestBody && (
                                            <div>
                                                <div className="flex items-center justify-between mb-2">
                                                    <h4 className="font-semibold text-lg">📤 Request Body</h4>
                                                    <Badge variant="secondary">{endpoint.requestBody.contentType}</Badge>
                                                </div>
                                                <div className="bg-slate-50 border border-slate-200 rounded-lg overflow-hidden">
                                                    {endpoint.requestBody.example && (
                                                        <div className="relative">
                                                            <div className="flex items-center justify-between bg-slate-100 px-4 py-2 border-b border-slate-200">
                                                                <span className="text-xs font-mono text-slate-600">Body (raw JSON)</span>
                                                                <button
                                                                    onClick={() => copyToClipboard(
                                                                        JSON.stringify(endpoint.requestBody.example, null, 2),
                                                                        `req-${endpoint.id}`
                                                                    )}
                                                                    className="text-slate-600 hover:text-slate-900 transition-colors"
                                                                >
                                                                    {copiedId === `req-${endpoint.id}` ? (
                                                                        <Check className="w-4 h-4 text-green-600" />
                                                                    ) : (
                                                                        <Copy className="w-4 h-4" />
                                                                    )}
                                                                </button>
                                                            </div>
                                                            <pre className="text-sm font-mono p-4 overflow-auto max-h-80 bg-white">
                                                                {JSON.stringify(endpoint.requestBody.example, null, 2)}
                                                            </pre>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        )}

                                        {/* Responses */}
                                        <div>
                                            <h4 className="font-semibold text-lg mb-3">📥 Responses</h4>
                                            <div className="space-y-4">
                                                {endpoint.responses.map((response, idx) => (
                                                    <div key={idx} className="border border-slate-200 rounded-lg overflow-hidden">
                                                        {/* Status Header */}
                                                        <div className={`px-4 py-3 border-b ${getStatusColor(response.statusCode)}`}>
                                                            <div className="flex items-center gap-3">
                                                                <span className="font-bold text-lg">{response.statusCode}</span>
                                                                <span className="font-semibold">{getStatusText(response.statusCode)}</span>
                                                                <span className="text-sm opacity-80">- {response.description}</span>
                                                            </div>
                                                        </div>

                                                        {/* Response Body */}
                                                        {response.example && (
                                                            <div className="relative">
                                                                <div className="flex items-center justify-between bg-slate-50 px-4 py-2 border-b border-slate-200">
                                                                    <span className="text-xs font-mono text-slate-600">Body (JSON)</span>
                                                                    <button
                                                                        onClick={() => copyToClipboard(
                                                                            JSON.stringify(response.example, null, 2),
                                                                            `res-${endpoint.id}-${idx}`
                                                                        )}
                                                                        className="text-slate-600 hover:text-slate-900 transition-colors"
                                                                    >
                                                                        {copiedId === `res-${endpoint.id}-${idx}` ? (
                                                                            <Check className="w-4 h-4 text-green-600" />
                                                                        ) : (
                                                                            <Copy className="w-4 h-4" />
                                                                        )}
                                                                    </button>
                                                                </div>
                                                                <pre className="text-sm font-mono p-4 overflow-auto max-h-80 bg-white">
                                                                    {JSON.stringify(response.example, null, 2)}
                                                                </pre>
                                                            </div>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            )}
                        </Card>
                    );
                })}
            </div>

            {/* Schemas */}
            {currentSpec.schemas.length > 0 && (
                <div className="space-y-4">
                    <h2 className="text-2xl font-bold">Data Schemas</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {currentSpec.schemas.map((schema) => (
                            <Card key={schema.name}>
                                <CardHeader>
                                    <CardTitle className="text-lg">{schema.name}</CardTitle>
                                    {schema.description && (
                                        <p className="text-sm text-muted-foreground">{schema.description}</p>
                                    )}
                                </CardHeader>
                                <CardContent>
                                    <pre className="text-xs bg-muted p-3 rounded overflow-auto max-h-60">
                                        {JSON.stringify({
                                            type: schema.type,
                                            properties: schema.properties,
                                            required: schema.required
                                        }, null, 2)}
                                    </pre>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
