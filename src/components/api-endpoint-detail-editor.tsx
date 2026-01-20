import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { useAPISpecStore } from '@/store/api-spec-store';
import { APIEndpoint, HTTPMethod } from '@/lib/api-spec-types';
import { useState, useEffect } from 'react';
import { Edit2, Save, X, Plus, Trash2 } from 'lucide-react';

interface EndpointDetailEditorProps {
    endpointId: string;
}

export function EndpointDetailEditor({ endpointId }: EndpointDetailEditorProps) {
    const { getEndpoint, updateEndpoint } = useAPISpecStore();
    const endpoint = getEndpoint(endpointId);

    const [isEditing, setIsEditing] = useState(false);
    const [editedEndpoint, setEditedEndpoint] = useState<APIEndpoint | null>(endpoint || null);

    useEffect(() => {
        setEditedEndpoint(endpoint || null);
    }, [endpoint]);

    if (!endpoint) {
        return (
            <Card>
                <CardContent className="p-6 text-center text-muted-foreground">
                    엔드포인트를 선택하세요
                </CardContent>
            </Card>
        );
    }

    const handleSave = () => {
        if (editedEndpoint) {
            updateEndpoint(endpointId, editedEndpoint);
        }
        setIsEditing(false);
    };

    const handleCancel = () => {
        setEditedEndpoint(endpoint);
        setIsEditing(false);
    };

    const methodColors: Record<HTTPMethod, string> = {
        GET: "bg-blue-600",
        POST: "bg-green-600",
        PUT: "bg-orange-600",
        PATCH: "bg-purple-600",
        DELETE: "bg-red-600"
    };

    return (
        <Card>
            <CardHeader>
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <span className={`px-3 py-1 rounded text-white text-sm font-bold ${methodColors[endpoint.method]}`}>
                            {endpoint.method}
                        </span>
                        {isEditing ? (
                            <Input
                                value={editedEndpoint?.path || ''}
                                onChange={(e) => setEditedEndpoint(prev => prev ? { ...prev, path: e.target.value } : null)}
                                className="font-mono"
                                placeholder="/api/endpoint"
                            />
                        ) : (
                            <span className="font-mono text-lg font-semibold">{endpoint.path}</span>
                        )}
                    </div>

                    <div className="flex gap-2">
                        {isEditing ? (
                            <>
                                <Button onClick={handleSave} size="sm">
                                    <Save className="w-4 h-4 mr-2" />
                                    저장
                                </Button>
                                <Button onClick={handleCancel} size="sm" variant="outline">
                                    <X className="w-4 h-4 mr-2" />
                                    취소
                                </Button>
                            </>
                        ) : (
                            <Button onClick={() => setIsEditing(true)} size="sm" variant="outline">
                                <Edit2 className="w-4 h-4 mr-2" />
                                편집
                            </Button>
                        )}
                    </div>
                </div>
            </CardHeader>

            <CardContent className="space-y-6">
                {/* Summary */}
                <div>
                    <label className="text-sm font-semibold text-gray-700">Summary</label>
                    {isEditing ? (
                        <Input
                            value={editedEndpoint?.summary || ''}
                            onChange={(e) => setEditedEndpoint(prev => prev ? { ...prev, summary: e.target.value } : null)}
                            className="mt-1"
                            placeholder="엔드포인트 요약"
                        />
                    ) : (
                        <p className="mt-1 text-gray-900">{endpoint.summary}</p>
                    )}
                </div>

                {/* Description */}
                <div>
                    <label className="text-sm font-semibold text-gray-700">Description</label>
                    {isEditing ? (
                        <textarea
                            value={editedEndpoint?.description || ''}
                            onChange={(e) => setEditedEndpoint(prev => prev ? { ...prev, description: e.target.value } : null)}
                            className="mt-1 w-full px-3 py-2 border rounded-md min-h-[80px]"
                            placeholder="상세 설명"
                        />
                    ) : (
                        <p className="mt-1 text-gray-700">{endpoint.description || '설명 없음'}</p>
                    )}
                </div>

                {/* Tags */}
                <div>
                    <label className="text-sm font-semibold text-gray-700">Tags</label>
                    <div className="mt-1 flex gap-2 flex-wrap">
                        {endpoint.tags.map((tag) => (
                            <span key={tag} className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                                {tag}
                            </span>
                        ))}
                    </div>
                </div>

                {/* Parameters */}
                {endpoint.parameters && endpoint.parameters.length > 0 && (
                    <div>
                        <label className="text-sm font-semibold text-gray-700">Parameters</label>
                        <div className="mt-2 space-y-2">
                            {endpoint.parameters.map((param, idx) => (
                                <div key={idx} className="p-3 bg-gray-50 rounded-md border">
                                    <div className="flex items-center gap-2">
                                        <span className="font-mono text-sm font-semibold text-blue-600">{param.name}</span>
                                        <span className="text-xs px-2 py-0.5 bg-gray-200 rounded">{param.in}</span>
                                        {param.required && (
                                            <span className="text-xs text-red-500">*required</span>
                                        )}
                                    </div>
                                    {param.description && (
                                        <p className="text-sm text-gray-600 mt-1">{param.description}</p>
                                    )}
                                    <div className="text-xs text-gray-500 mt-1 font-mono">
                                        Type: {param.schema.type}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Request Body */}
                {endpoint.requestBody && (
                    <div>
                        <label className="text-sm font-semibold text-gray-700">📥 Request Body</label>
                        <div className="mt-2 p-4 bg-green-50 rounded-md border border-green-200">
                            <div className="flex items-center gap-2 mb-2">
                                <span className="text-xs font-semibold text-green-800">
                                    {endpoint.requestBody.contentType}
                                </span>
                                {endpoint.requestBody.required && (
                                    <span className="text-xs text-red-500">*required</span>
                                )}
                            </div>
                            {endpoint.requestBody.description && (
                                <p className="text-sm text-gray-700 mb-2">{endpoint.requestBody.description}</p>
                            )}
                            <pre className="text-xs bg-white p-3 rounded border overflow-auto max-h-60">
                                {JSON.stringify(endpoint.requestBody.schema, null, 2)}
                            </pre>
                            {endpoint.requestBody.example && (
                                <div className="mt-2">
                                    <div className="text-xs font-semibold text-gray-700 mb-1">Example:</div>
                                    <pre className="text-xs bg-white p-3 rounded border overflow-auto">
                                        {JSON.stringify(endpoint.requestBody.example, null, 2)}
                                    </pre>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Responses */}
                <div>
                    <label className="text-sm font-semibold text-gray-700">📤 Responses</label>
                    <div className="mt-2 space-y-3">
                        {endpoint.responses.map((response, idx) => {
                            const statusColor = response.statusCode >= 200 && response.statusCode < 300
                                ? 'bg-green-100 text-green-800 border-green-200'
                                : response.statusCode >= 400
                                    ? 'bg-red-100 text-red-800 border-red-200'
                                    : 'bg-yellow-100 text-yellow-800 border-yellow-200';

                            return (
                                <div key={idx} className={`p-4 rounded-md border ${statusColor}`}>
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="font-bold">{response.statusCode}</span>
                                        <span className="text-sm">{response.description}</span>
                                    </div>
                                    {response.schema && (
                                        <pre className="text-xs bg-white p-3 rounded border overflow-auto max-h-40 mt-2">
                                            {JSON.stringify(response.schema, null, 2)}
                                        </pre>
                                    )}
                                    {response.example && (
                                        <div className="mt-2">
                                            <div className="text-xs font-semibold mb-1">Example:</div>
                                            <pre className="text-xs bg-white p-3 rounded border overflow-auto">
                                                {JSON.stringify(response.example, null, 2)}
                                            </pre>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Examples */}
                {endpoint.examples && endpoint.examples.length > 0 && (
                    <div>
                        <label className="text-sm font-semibold text-gray-700">💡 Examples</label>
                        <div className="mt-2 space-y-3">
                            {endpoint.examples.map((example, idx) => (
                                <div key={idx} className="p-4 bg-blue-50 rounded-md border border-blue-200">
                                    <div className="font-semibold text-blue-900 mb-2">{example.name}</div>
                                    {example.description && (
                                        <p className="text-sm text-gray-700 mb-2">{example.description}</p>
                                    )}
                                    {example.request && (
                                        <div className="mb-2">
                                            <div className="text-xs font-semibold text-gray-700 mb-1">Request:</div>
                                            <pre className="text-xs bg-white p-2 rounded border overflow-auto">
                                                {JSON.stringify(example.request, null, 2)}
                                            </pre>
                                        </div>
                                    )}
                                    {example.response && (
                                        <div>
                                            <div className="text-xs font-semibold text-gray-700 mb-1">
                                                Response ({example.response.statusCode}):
                                            </div>
                                            <pre className="text-xs bg-white p-2 rounded border overflow-auto">
                                                {JSON.stringify(example.response.body, null, 2)}
                                            </pre>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
