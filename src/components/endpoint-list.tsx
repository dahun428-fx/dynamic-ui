import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { APIEndpoint, mockEndpoints } from '@/lib/api-types';
import { useUIStore } from '@/store/ui-store';
import { useState } from 'react';

export function EndpointList() {
    const [endpoints] = useState<APIEndpoint[]>(mockEndpoints);
    const { currentPlan, setPlan } = useUIStore();
    const selectedId = currentPlan?.focus?.componentId;

    const handleSelect = (endpoint: APIEndpoint) => {
        // EndpointEditor로 전환
        setPlan({
            layout: ["EndpointList", "EndpointEditor"],
            focus: { componentId: endpoint.id },
            mode: "edit"
        });
    };

    const getMethodColor = (method: string) => {
        const colors = {
            GET: "bg-blue-100 text-blue-800 border-blue-200",
            POST: "bg-green-100 text-green-800 border-green-200",
            PUT: "bg-orange-100 text-orange-800 border-orange-200",
            DELETE: "bg-red-100 text-red-800 border-red-200",
            PATCH: "bg-purple-100 text-purple-800 border-purple-200"
        };
        return colors[method as keyof typeof colors] || "bg-gray-100 text-gray-800";
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>📋 API Endpoints</CardTitle>
                <CardDescription>
                    {endpoints.length}개의 엔드포인트
                </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="space-y-2">
                    {endpoints.map((endpoint) => (
                        <button
                            key={endpoint.id}
                            onClick={() => handleSelect(endpoint)}
                            className={`w-full text-left p-3 rounded-lg border-2 transition-all hover:shadow-md ${selectedId === endpoint.id
                                    ? 'border-primary bg-primary/5'
                                    : 'border-gray-200 hover:border-gray-300'
                                }`}
                        >
                            <div className="flex items-center gap-3">
                                <span className={`px-2 py-1 rounded text-xs font-semibold border ${getMethodColor(endpoint.method)}`}>
                                    {endpoint.method}
                                </span>
                                <span className="font-mono text-sm font-medium flex-1">
                                    {endpoint.path}
                                </span>
                            </div>
                            <p className="text-sm text-gray-600 mt-1 ml-16">
                                {endpoint.summary}
                            </p>
                            {endpoint.tags && endpoint.tags.length > 0 && (
                                <div className="flex gap-1 mt-2 ml-16">
                                    {endpoint.tags.map((tag) => (
                                        <span key={tag} className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-xs">
                                            {tag}
                                        </span>
                                    ))}
                                </div>
                            )}
                        </button>
                    ))}
                </div>
            </CardContent>
        </Card>
    );
}
