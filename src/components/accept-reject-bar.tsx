import { Button } from './ui/button';
import { Card } from './ui/card';
import { useUIStore } from '@/store/ui-store';
import { Check, X, Undo, History } from 'lucide-react';
import { useState } from 'react';

export function AcceptRejectBar() {
    const { currentPlan, history, undo, addToHistory } = useUIStore();
    const [showDiff, setShowDiff] = useState(false);

    if (!currentPlan) return null;

    const handleAccept = () => {
        console.log('✅ Accepted:', currentPlan);
        // Phase 3: Patch 생성 로직 추가 예정
        alert('UI Plan이 승인되었습니다!\n\n다음 단계: LLM에게 변경사항 전달');
    };

    const handleReject = () => {
        console.log('❌ Rejected:', currentPlan);
        undo();
        alert('이전 상태로 되돌렸습니다.');
    };

    const handleUndo = () => {
        undo();
    };

    return (
        <Card className="fixed bottom-4 right-4 p-4 shadow-lg border-2 bg-white z-50">
            <div className="flex items-center gap-3">
                {/* Accept 버튼 */}
                <Button
                    onClick={handleAccept}
                    className="bg-green-600 hover:bg-green-700 text-white"
                >
                    <Check className="w-4 h-4 mr-2" />
                    Accept
                </Button>

                {/* Reject 버튼 */}
                <Button
                    onClick={handleReject}
                    variant="destructive"
                    disabled={history.length === 0}
                >
                    <X className="w-4 h-4 mr-2" />
                    Reject
                </Button>

                {/* Undo 버튼 */}
                <Button
                    onClick={handleUndo}
                    variant="outline"
                    disabled={history.length === 0}
                >
                    <Undo className="w-4 h-4 mr-2" />
                    Undo
                </Button>

                {/* Diff 토글 */}
                <Button
                    onClick={() => setShowDiff(!showDiff)}
                    variant="outline"
                    disabled={history.length === 0}
                >
                    <History className="w-4 h-4 mr-2" />
                    {showDiff ? 'Hide' : 'Show'} Diff
                </Button>

                {/* 히스토리 카운트 */}
                <span className="text-sm text-gray-500 ml-2">
                    History: {history.length}
                </span>
            </div>

            {/* Diff 뷰어 */}
            {showDiff && history.length > 0 && (
                <div className="mt-4 p-3 bg-gray-50 rounded-md max-h-60 overflow-auto">
                    <h4 className="text-sm font-semibold mb-2">Previous State:</h4>
                    <pre className="text-xs">
                        {JSON.stringify(history[history.length - 1], null, 2)}
                    </pre>
                    <h4 className="text-sm font-semibold mt-3 mb-2">Current State:</h4>
                    <pre className="text-xs">
                        {JSON.stringify(currentPlan, null, 2)}
                    </pre>
                </div>
            )}
        </Card>
    );
}
