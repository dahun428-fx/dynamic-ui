"use client";

import * as React from "react";
import { ArrowUp, StopCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface ChatInputProps {
    onSubmit: (value: string) => void;
    isLoading: boolean;
    stop?: () => void;
    placeholder?: string;
}

export function ChatInput({
    onSubmit,
    isLoading,
    stop,
    placeholder = "Describe the UI you want to generate...",
}: ChatInputProps) {
    const [input, setInput] = React.useState("");
    const textareaRef = React.useRef<HTMLTextAreaElement>(null);

    const adjustHeight = () => {
        const textarea = textareaRef.current;
        if (textarea) {
            textarea.style.height = "auto";
            textarea.style.height = `${Math.min(textarea.scrollHeight, 200)}px`;
        }
    };

    React.useEffect(() => {
        adjustHeight();
    }, [input]);

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSubmit();
        }
    };

    const handleSubmit = () => {
        if (!input.trim()) return;
        onSubmit(input);
        setInput("");
        if (textareaRef.current) {
            textareaRef.current.style.height = "auto";
        }
    };

    return (
        <div className="relative w-full max-w-2xl mx-auto">
            <div className="relative flex items-end w-full p-2 overflow-hidden transition-all border rounded-2xl bg-background focus-within:ring-1 focus-within:ring-ring border-input shadow-sm">
                <textarea
                    ref={textareaRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={placeholder}
                    rows={1}
                    className="flex-1 w-full min-h-[40px] px-3 py-3 text-sm resize-none bg-transparent border-0 placeholder:text-muted-foreground focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 scrollbar-hide"
                    style={{ maxHeight: "200px" }}
                />
                <div className="flex pb-1 pl-2">
                    <AnimatePresence mode="wait">
                        {isLoading ? (
                            <motion.div
                                key="stop"
                                initial={{ opacity: 0, scale: 0.8 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.8 }}
                            >
                                <Button
                                    size="icon"
                                    variant="ghost"
                                    className="rounded-full w-8 h-8 hover:bg-destructive/10 text-destructive"
                                    onClick={stop}
                                >
                                    <StopCircle className="w-5 h-5" />
                                    <span className="sr-only">Stop generating</span>
                                </Button>
                            </motion.div>
                        ) : (
                            <motion.div
                                key="submit"
                                initial={{ opacity: 0, scale: 0.8 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.8 }}
                            >
                                <Button
                                    size="icon"
                                    className={cn(
                                        "rounded-full w-8 h-8 transition-colors",
                                        input.trim()
                                            ? "bg-primary text-primary-foreground"
                                            : "bg-muted text-muted-foreground hover:bg-muted"
                                    )}
                                    disabled={!input.trim()}
                                    onClick={handleSubmit}
                                >
                                    <ArrowUp className="w-4 h-4" />
                                    <span className="sr-only">Send message</span>
                                </Button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
}
