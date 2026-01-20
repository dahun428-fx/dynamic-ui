import { ChatMessageList, Message } from './chat-message';
import { ChatInput } from './chat-input';
import { useRef, useEffect } from 'react';

interface ChatPanelProps {
    messages: Message[];
    onSendMessage: (message: string) => void;
    isLoading?: boolean;
}

export function ChatPanel({ messages, onSendMessage, isLoading }: ChatPanelProps) {
    const containerRef = useRef<HTMLDivElement>(null);

    // Auto scroll to bottom
    useEffect(() => {
        if (containerRef.current) {
            containerRef.current.scrollTop = containerRef.current.scrollHeight;
        }
    }, [messages]);

    return (
        <div className="flex h-full flex-col bg-white border-r">
            {/* Header */}
            <div className="flex h-14 items-center justify-center border-b bg-white px-4">
                <h2 className="text-lg font-semibold text-gray-900">AI 챗봇</h2>
            </div>

            {/* Messages */}
            <div
                ref={containerRef}
                className="flex-1 overflow-y-auto px-4 py-4"
                style={{ overscrollBehavior: 'contain' }}
            >
                {messages.length === 0 ? (
                    <div className="flex h-full items-center justify-center text-center text-gray-500">
                        <div>
                            <p className="text-base">👋 안녕하세요!</p>
                            <p className="mt-2 text-sm">API 설계에 대해 무엇이든 물어보세요.</p>
                        </div>
                    </div>
                ) : (
                    <ChatMessageList messages={messages} />
                )}
            </div>

            {/* Input */}
            <ChatInput
                onSend={onSendMessage}
                isLoading={isLoading}
                placeholder="API 설계에 대해 물어보세요..."
            />
        </div>
    );
}
