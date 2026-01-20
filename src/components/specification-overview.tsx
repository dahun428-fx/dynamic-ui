import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { useAPISpecStore } from '@/store/api-spec-store';
import { useState } from 'react';
import { Edit2, Save, X } from 'lucide-react';

export function SpecificationOverview() {
    const { currentSpec, updateSpec } = useAPISpecStore();
    const [isEditing, setIsEditing] = useState(false);
    const [editedSpec, setEditedSpec] = useState(currentSpec);

    if (!currentSpec) {
        return (
            <Card>
                <CardContent className="p-6 text-center text-muted-foreground">
                    API 설계서를 선택하거나 생성하세요
                </CardContent>
            </Card>
        );
    }

    const handleSave = () => {
        if (editedSpec) {
            updateSpec(currentSpec.id, {
                title: editedSpec.title,
                version: editedSpec.version,
                baseUrl: editedSpec.baseUrl,
                description: editedSpec.description
            });
        }
        setIsEditing(false);
    };

    const handleCancel = () => {
        setEditedSpec(currentSpec);
        setIsEditing(false);
    };

    return (
        <Card className="border-2 border-primary/20">
            <CardHeader>
                <div className="flex items-center justify-between">
                    <div className="flex-1">
                        {isEditing ? (
                            <Input
                                value={editedSpec?.title || ''}
                                onChange={(e) => setEditedSpec(prev => prev ? { ...prev, title: e.target.value } : null)}
                                className="text-2xl font-bold mb-2"
                                placeholder="API 제목"
                            />
                        ) : (
                            <CardTitle className="text-2xl">{currentSpec.title}</CardTitle>
                        )}

                        {isEditing ? (
                            <Input
                                value={editedSpec?.version || ''}
                                onChange={(e) => setEditedSpec(prev => prev ? { ...prev, version: e.target.value } : null)}
                                className="text-sm mt-2"
                                placeholder="버전 (예: 1.0.0)"
                            />
                        ) : (
                            <CardDescription className="text-base">
                                Version {currentSpec.version}
                            </CardDescription>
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

            <CardContent className="space-y-4">
                {/* Base URL */}
                <div>
                    <label className="text-sm font-semibold text-gray-700">Base URL</label>
                    {isEditing ? (
                        <Input
                            value={editedSpec?.baseUrl || ''}
                            onChange={(e) => setEditedSpec(prev => prev ? { ...prev, baseUrl: e.target.value } : null)}
                            className="mt-1 font-mono"
                            placeholder="/api/v1"
                        />
                    ) : (
                        <div className="mt-1 px-3 py-2 bg-gray-50 rounded-md font-mono text-sm">
                            {currentSpec.baseUrl}
                        </div>
                    )}
                </div>

                {/* Description */}
                <div>
                    <label className="text-sm font-semibold text-gray-700">설명</label>
                    {isEditing ? (
                        <textarea
                            value={editedSpec?.description || ''}
                            onChange={(e) => setEditedSpec(prev => prev ? { ...prev, description: e.target.value } : null)}
                            className="mt-1 w-full px-3 py-2 border rounded-md min-h-[80px]"
                            placeholder="API 설명을 입력하세요"
                        />
                    ) : (
                        <p className="mt-1 text-gray-700">
                            {currentSpec.description}
                        </p>
                    )}
                </div>

                {/* Statistics */}
                <div className="grid grid-cols-3 gap-4 pt-4 border-t">
                    <div className="text-center">
                        <div className="text-2xl font-bold text-primary">
                            {currentSpec.endpoints.length}
                        </div>
                        <div className="text-sm text-muted-foreground">Endpoints</div>
                    </div>
                    <div className="text-center">
                        <div className="text-2xl font-bold text-primary">
                            {currentSpec.schemas.length}
                        </div>
                        <div className="text-sm text-muted-foreground">Schemas</div>
                    </div>
                    <div className="text-center">
                        <div className="text-2xl font-bold text-primary">
                            {currentSpec.endpoints.reduce((sum, e) => sum + (e.tags?.length || 0), 0)}
                        </div>
                        <div className="text-sm text-muted-foreground">Tags</div>
                    </div>
                </div>

                {/* Metadata */}
                <div className="pt-4 border-t text-xs text-gray-500">
                    <div>생성: {new Date(currentSpec.metadata.createdAt).toLocaleString('ko-KR')}</div>
                    <div>수정: {new Date(currentSpec.metadata.updatedAt).toLocaleString('ko-KR')}</div>
                    {currentSpec.metadata.author && <div>작성자: {currentSpec.metadata.author}</div>}
                </div>
            </CardContent>
        </Card>
    );
}
