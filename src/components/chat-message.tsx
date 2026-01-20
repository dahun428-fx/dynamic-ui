import { memo } from 'react';
import { cn } from '@/lib/utils';

export interface Message {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    timestamp: Date;
}

interface ChatMessageProps {
    message: Message;
}

// 봇 로고
const BotLogo = () => (
    <div className="mb-[6px]">
        <svg
            width="25"
            height="25"
            viewBox="0 0 25 25"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <circle cx="12.5" cy="12.5" r="12" fill="#0F75BD" />
            <path
                d="M14.5 12.5C15.1904 12.5 15.75 11.9404 15.75 11.25C15.75 10.5596 15.1904 10 14.5 10C13.8096 10 13.25 10.5596 13.25 11.25C13.25 11.9404 13.8096 12.5 14.5 12.5Z"
                fill="white"
            />
            <path
                d="M10.5 12.5C11.1904 12.5 11.75 11.9404 11.75 11.25C11.75 10.5596 11.1904 10 10.5 10C9.80964 10 9.25 10.5596 9.25 11.25C9.25 11.9404 9.80964 12.5 10.5 12.5Z"
                fill="white"
            />
        </svg>
    </div>
);

export const ChatMessage = memo(function ChatMessage({ message }: ChatMessageProps) {
    const isUser = message.role === 'user';

    if (isUser) {
        return (
            <div className="flex w-full justify-end mb-4">
                <div
                    className={cn(
                        'max-w-[80%] whitespace-pre-wrap break-words',
                        'rounded-bl-2xl rounded-br-[4px] rounded-t-2xl',
                        'bg-gray-100 text-gray-900',
                        'py-3 px-4'
                    )}
                >
                    <p className="text-sm leading-relaxed">{message.content}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="flex w-full justify-start mb-4">
            <div className="max-w-[80%]">
                <BotLogo />
                <div className="pb-3 pt-1 text-gray-800">
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
                </div>
            </div>
        </div>
    );
});

interface ChatMessageListProps {
    messages: Message[];
}

export const ChatMessageList = memo(function ChatMessageList({ messages }: ChatMessageListProps) {
    return (
        <div className="flex flex-col">
            {messages.map((message) => (
                <ChatMessage key={message.id} message={message} />
            ))}
        </div>
    );
});
