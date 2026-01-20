import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Loader2, Send, AlertCircle } from 'lucide-react';
import { useState } from 'react';
import { classifyIntent, IntentType } from '@/lib/intent-classifier';

interface APIGeneratorChatProps {
    onGenerate: (prompt: string, intent: IntentType) => void;
    isLoading: boolean;
    error?: string;
}

export function APIGeneratorChat({ onGenerate, isLoading, error }: APIGeneratorChatProps) {
    const [input, setInput] = useState('');
    const [lastIntent, setLastIntent] = useState<IntentType | null>(null);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || isLoading) return;

        // Classify intent
        const classification = classifyIntent(input);
        setLastIntent(classification.intent);

        // Check if invalid
        if (classification.intent === IntentType.INVALID) {
            alert('이 도구는 API 설계서 제작 전용입니다.\n\n예시:\n- "로그인 API 만들어줘"\n- "회원가입 엔드포인트 추가해줘"\n- "사용자 조회 API 설계해줘"');
            return;
        }

        onGenerate(input, classification.intent);
        setInput('');
    };

    const examples = [
        '로그인 API 만들어줘',
        '사용자 인증 API 설계해줘',
        '상품 관리 API 만들어줘',
        '회원가입 엔드포인트 추가해줘'
    ];

    return (
        <Card>
            <CardHeader>
                <CardTitle>🤖 AI API 설계 도우미</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                {/* Examples */}
                <div>
                    <div className="text-sm font-semibold text-gray-700 mb-2">예시:</div>
                    <div className="flex flex-wrap gap-2">
                        {examples.map((example, idx) => (
                            <button
                                key={idx}
                                onClick={() => setInput(example)}
                                className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded-full transition"
                                disabled={isLoading}
                            >
                                {example}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Input Form */}
                <form onSubmit={handleSubmit} className="flex gap-2">
                    <Input
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="예: 로그인 API 만들어줘"
                        disabled={isLoading}
                        className="flex-1"
                    />
                    <Button type="submit" disabled={isLoading || !input.trim()}>
                        {isLoading ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                            <Send className="w-4 h-4" />
                        )}
                    </Button>
                </form>

                {/* Intent Display */}
                {lastIntent && lastIntent !== IntentType.INVALID && (
                    <div className="text-xs text-gray-500">
                        감지된 의도: <span className="font-semibold">{lastIntent}</span>
                    </div>
                )}

                {/* Error Display */}
                {error && (
                    <div className="p-3 bg-red-50 border border-red-200 rounded-md flex items-start gap-2">
                        <AlertCircle className="w-4 h-4 text-red-600 mt-0.5" />
                        <div className="text-sm text-red-800">{error}</div>
                    </div>
                )}

                {/* Loading State */}
                {isLoading && (
                    <div className="p-4 bg-blue-50 border border-blue-200 rounded-md">
                        <div className="flex items-center gap-2 text-blue-800">
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span className="text-sm">API 설계서 생성 중...</span>
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
