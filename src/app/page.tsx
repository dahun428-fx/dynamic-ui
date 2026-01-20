"use client";

import { useAPISpecStore } from "@/store/api-spec-store";
import { mockAuthAPISpec } from "@/lib/mock-api-specs";
import { repairAPISpec } from "@/lib/api-repair";
import { APISpecificationView } from "@/components/api-specification-view";
import { SpecificationManager } from "@/components/specification-manager";
import { ChangeHistory } from "@/components/change-history";
import { ChatPanel } from "@/components/chat-panel";
import { Message } from "@/components/chat-message";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import { Menu, X } from "lucide-react";
import { experimental_useObject as useObject } from "@ai-sdk/react";
import { IntentType, classifyIntent } from "@/lib/intent-classifier";
import { z } from "zod";

export default function Page() {
  const { currentSpec, createSpec } = useAPISpecStore();
  const [chatMessages, setChatMessages] = useState<Message[]>([]);
  const [showSidebar, setShowSidebar] = useState(false);

  // LLM Integration
  const { object, submit, isLoading, error } = useObject({
    api: "/api/generate",
    schema: z.any(),
    onFinish: ({ object: result }) => {
      if (result) {
        // LLM 출력 수정 (properties 문자열 파싱, $ref 제거, example 추가)
        const repairedSpec = repairAPISpec(result);
        createSpec(repairedSpec);

        // Add assistant message
        setChatMessages(prev => [
          ...prev,
          {
            id: `msg-${Date.now()}`,
            role: 'assistant',
            content: `API 설계서 "${repairedSpec.title}"를 생성했습니다!`,
            timestamp: new Date()
          }
        ]);
      }
    }
  });

  // Load spec on mount
  useEffect(() => {
    const { cachedSpecs } = useAPISpecStore.getState();
    const cachedSpecIds = Object.keys(cachedSpecs);

    if (cachedSpecIds.length > 0) {
      // 캐시에 저장된 첫 번째 (유일한) API 로드
      const firstSpecId = cachedSpecIds[0];
      const firstSpec = cachedSpecs[firstSpecId];

      // currentSpec이 없으면 캐시에서 로드
      if (!currentSpec && firstSpec) {
        useAPISpecStore.setState({ currentSpec: firstSpec });
      }
    } else {
      // 캐시가 비어있으면 Mock 데이터 로드
      createSpec(mockAuthAPISpec);
    }
  }, []);

  const handleGenerate = (prompt: string, intent: IntentType) => {
    submit({ prompt });
  };

  const handleSendMessage = (message: string) => {
    // Add user message
    const userMessage: Message = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: message,
      timestamp: new Date()
    };
    setChatMessages(prev => [...prev, userMessage]);

    // Classify intent and generate
    const classification = classifyIntent(message);

    if (classification.intent === IntentType.INVALID) {
      // Add error message
      setChatMessages(prev => [
        ...prev,
        {
          id: `msg-${Date.now()}-error`,
          role: 'assistant',
          content: '이 도구는 API 설계서 제작 전용입니다.\n\n예시:\n- "로그인 API 만들어줘"\n- "회원가입 엔드포인트 추가해줘"',
          timestamp: new Date()
        }
      ]);
      return;
    }

    handleGenerate(message, classification.intent);
  };

  return (
    <div className="flex h-screen bg-muted/30">
      {/* Left: Chat Panel */}
      <div className="w-80 flex-shrink-0">
        <ChatPanel
          messages={chatMessages}
          onSendMessage={handleSendMessage}
          isLoading={isLoading}
        />
      </div>

      {/* Right: Main Content */}
      <main className="flex-1 overflow-y-auto relative">
        {/* Hamburger Menu Button */}
        <Button
          onClick={() => setShowSidebar(!showSidebar)}
          className="fixed top-4 right-4 z-50"
          size="icon"
          variant="outline"
        >
          {showSidebar ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </Button>

        {/* Sidebar Overlay */}
        {showSidebar && (
          <div
            className="fixed inset-0 bg-black/20 z-40"
            onClick={() => setShowSidebar(false)}
          />
        )}

        {/* Sidebar */}
        <div
          className={`fixed top-0 right-0 h-full w-96 bg-white shadow-2xl z-40 transform transition-transform duration-300 overflow-y-auto ${showSidebar ? 'translate-x-0' : 'translate-x-full'
            }`}
        >
          <div className="p-6 space-y-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">설정 & 히스토리</h2>
              <Button
                onClick={() => setShowSidebar(false)}
                size="icon"
                variant="ghost"
              >
                <X className="w-5 h-5" />
              </Button>
            </div>
            <SpecificationManager />
            <ChangeHistory />
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex min-h-full flex-col items-center p-4 md:p-8">
          <div className="w-full max-w-6xl">
            <APISpecificationView />
          </div>
        </div>
      </main>
    </div>
  );
}
