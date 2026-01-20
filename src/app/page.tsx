"use client";

import { experimental_useObject as useObject } from "@ai-sdk/react";
import { uiPlanSchema } from "@/lib/ui-plan";
import { LayoutRenderer } from "@/components/layout-renderer";
import { ChatInput } from "@/components/chat-input";
import { AcceptRejectBar } from "@/components/accept-reject-bar";
import { useUIStore } from "@/store/ui-store";
import { mockPlans, mockComponents } from "@/lib/mock-data";
import { useState } from "react";
import { Loader2, AlertCircle } from "lucide-react";

export default function Page() {
  const [useMock, setUseMock] = useState(true); // Mock 모드 토글
  const [validationError, setValidationError] = useState<string | null>(null);

  const { currentPlan, setPlan, updateComponent, reset } = useUIStore();

  const { object, submit, isLoading, stop, error } = useObject({
    api: "/api/generate",
    schema: uiPlanSchema,
    onFinish: ({ object: result }) => {
      if (result) {
        setPlan(result);
        // TODO: LLM이 컴포넌트 데이터도 생성하도록 수정 필요
      }
    }
  });

  // Mock 모드: 미리 정의된 레이아웃 선택
  const handleMockSelect = (planKey: string) => {
    const plan = mockPlans[planKey];
    setPlan(plan);

    // Mock 컴포넌트 데이터 로드
    Object.entries(mockComponents).forEach(([id, data]) => {
      updateComponent(id, data);
    });
  };

  return (
    <main className="flex min-h-screen flex-col items-center p-4 md:p-24 bg-muted/30">
      {/* 헤더 */}
      <div className="z-10 w-full max-w-6xl mb-8">
        <div className="flex items-center justify-between p-4 rounded-xl border bg-background shadow-sm">
          <h1 className="text-2xl font-bold">Dynamic UI Generator</h1>
          <div className="flex gap-2 items-center">
            <span className="text-sm text-muted-foreground">
              {useMock ? "Mock 모드" : "LLM 모드"}
            </span>
            <button
              onClick={() => {
                setUseMock(!useMock);
                reset();
              }}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition"
            >
              {useMock ? "LLM 모드로 전환" : "Mock 모드로 전환"}
            </button>
          </div>
        </div>
      </div>

      {/* Mock 모드: 레이아웃 선택 버튼 */}
      {useMock && (
        <div className="w-full max-w-6xl mb-6">
          <div className="p-4 rounded-xl border bg-background shadow-sm">
            <h2 className="text-lg font-semibold mb-3">레이아웃 선택</h2>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => handleMockSelect("simple")}
                className="px-4 py-2 bg-blue-100 hover:bg-blue-200 text-blue-900 rounded-md transition"
              >
                Simple (CustomComponent만)
              </button>
              <button
                onClick={() => handleMockSelect("editor")}
                className="px-4 py-2 bg-green-100 hover:bg-green-200 text-green-900 rounded-md transition"
              >
                Editor (List + Editor)
              </button>
              <button
                onClick={() => handleMockSelect("full")}
                className="px-4 py-2 bg-purple-100 hover:bg-purple-200 text-purple-900 rounded-md transition"
              >
                Full (List + Editor + Preview)
              </button>
              <button
                onClick={() => handleMockSelect("custom")}
                className="px-4 py-2 bg-orange-100 hover:bg-orange-200 text-orange-900 rounded-md transition"
              >
                Custom (로그인 폼)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* LLM 모드: 채팅 입력 */}
      {!useMock && (
        <div className="w-full max-w-3xl mb-6">
          <ChatInput
            onSubmit={(prompt) => submit({ prompt })}
            isLoading={isLoading}
            stop={stop}
            placeholder="원하는 UI 레이아웃을 설명하세요..."
          />

          {/* 에러 표시 */}
          {error && (
            <div className="mt-4 p-4 text-red-500 bg-red-100 rounded-lg border border-red-200">
              <div className="flex items-center gap-2 mb-2">
                <AlertCircle className="w-5 h-5" />
                <span className="font-semibold">API Error</span>
              </div>
              <p className="text-sm">{error.message}</p>
            </div>
          )}

          {/* 로딩 */}
          {isLoading && (
            <div className="mt-4 flex items-center justify-center">
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
              <span className="ml-2 text-sm text-muted-foreground">UI Plan 생성 중...</span>
            </div>
          )}
        </div>
      )}

      {/* 렌더링 영역 */}
      <div className="w-full max-w-6xl">
        {currentPlan ? (
          <div className="space-y-4">
            {/* 현재 Plan 정보 */}
            <div className="p-3 bg-gray-100 rounded-lg text-sm">
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-semibold">Layout:</span>{" "}
                  <span className="text-gray-700">{currentPlan.layout.join(" → ")}</span>
                </div>
                <div>
                  <span className="font-semibold">Mode:</span>{" "}
                  <span className="text-gray-700">{currentPlan.mode}</span>
                </div>
              </div>
              {currentPlan.focus?.componentId && (
                <div className="mt-1">
                  <span className="font-semibold">Focus:</span>{" "}
                  <span className="text-gray-700">{currentPlan.focus.componentId}</span>
                </div>
              )}
            </div>

            {/* Layout Renderer */}
            <LayoutRenderer plan={currentPlan} />
          </div>
        ) : (
          <div className="p-12 text-center text-muted-foreground border-2 border-dashed rounded-xl">
            <p className="text-lg">
              {useMock
                ? "위에서 레이아웃을 선택하세요"
                : "UI 레이아웃을 설명해주세요"}
            </p>
          </div>
        )}
      </div>

      {/* Accept/Reject Bar */}
      <AcceptRejectBar />
    </main>
  );
}
