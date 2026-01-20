import { memo, useState, useCallback, useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { Send } from 'lucide-react';

interface ChatInputProps {
    onSend: (message: string) => void;
    disabled?: boolean;
    isLoading?: boolean;
    placeholder?: string;
}

const INPUT_MAX_HEIGHT = 34;
const MAX_LINES = 3;

export const ChatInput = memo(function ChatInput({
    onSend,
    disabled = false,
    isLoading = false,
    placeholder = '무엇이든 물어보세요',
}: ChatInputProps) {
    const [value, setValue] = useState('');
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    const resizeTextarea = useCallback((el: HTMLTextAreaElement) => {
        const lineHeight = parseFloat(getComputedStyle(el).lineHeight || '22');
        const maxHeight = lineHeight * MAX_LINES;

        el.style.height = `${INPUT_MAX_HEIGHT}px`;
        const nextHeight = Math.min(el.scrollHeight, maxHeight);
        el.style.height = `${nextHeight}px`;
        el.style.maxHeight = `${maxHeight}px`;
    }, []);

    useEffect(() => {
        if (textareaRef.current) resizeTextarea(textareaRef.current);
    }, [resizeTextarea]);

    const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setValue(e.target.value);
        resizeTextarea(e.target);
    };

    const handleSubmit = useCallback(() => {
        if (!value.trim() || disabled || isLoading) return;
        onSend(value.trim());
        setValue('');
        if (textareaRef.current) {
            textareaRef.current.style.height = `${INPUT_MAX_HEIGHT}px`;
        }
    }, [value, disabled, isLoading, onSend]);

    const handleKeyDown = useCallback(
        (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
            if (e.nativeEvent.isComposing) return;
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSubmit();
            }
        },
        [handleSubmit]
    );

    const isValid = value.trim().length > 0;

    return (
        <div className="border-t bg-white p-4">
            <div
                className={cn(
                    'relative flex min-h-[44px] items-end gap-2 rounded-lg border bg-white px-3 py-2',
                    isValid && !disabled && !isLoading ? 'border-primary' : 'border-gray-200'
                )}
            >
                <textarea
                    ref={textareaRef}
                    value={value}
                    onChange={handleInput}
                    onKeyDown={handleKeyDown}
                    placeholder={placeholder}
                    disabled={disabled || isLoading}
                    rows={1}
                    autoComplete="off"
                    className={cn(
                        'h-auto w-full resize-none bg-white text-sm leading-[22px] text-black',
                        'placeholder:text-gray-400 focus:outline-none',
                        'overflow-y-auto scrollbar-hide',
                        'disabled:cursor-not-allowed disabled:opacity-50'
                    )}
                />
                <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={disabled || !isValid || isLoading}
                    className={cn(
                        'self-end p-1 rounded transition-colors',
                        isValid && !disabled && !isLoading
                            ? 'text-primary hover:bg-primary/10'
                            : 'text-gray-400 cursor-not-allowed'
                    )}
                    aria-label="메시지 전송"
                >
                    <Send className="w-5 h-5" />
                </button>
            </div>
        </div>
    );
});
