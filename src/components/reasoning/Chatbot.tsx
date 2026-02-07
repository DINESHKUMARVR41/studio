'use client';
import React, { useState, useRef, useEffect } from "react";
import { Send, Loader2, User } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { chat, Message } from "@/ai/flows/chat-flow";
import { cn } from "@/lib/utils";
import CognitoLogo from "../CognitoLogo";
import type { Memory } from "@/lib/types";

const Chatbot = ({ memories }: { memories: Memory[] }) => {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', content: "Hello! I'm Recall AI. I can now access your timeline. Ask me anything about your memories." }
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const history = messages.filter(m => m.role !== 'model' || !m.content.startsWith("Hello! I'm Recall AI"));
      
      const relevantMemories = memories.map(({ content, type, date, completed }) => ({
        content,
        type,
        date,
        completed: completed === undefined ? "N/A" : completed,
      }));
      
      const result = await chat({
        history,
        message: input,
        memories: JSON.stringify(relevantMemories),
      });
      
      const aiMessage: Message = { role: 'model', content: result.response };
      setMessages(prev => [...prev, aiMessage]);

    } catch (error) {
      console.error("Chat failed:", error);
      const errorMessage: Message = { role: 'model', content: "Sorry, something went wrong. Please try again." };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSend();
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-6">
        {messages.map((message, index) => (
          <div
            key={index}
            className={cn(
              "flex items-start gap-3",
              message.role === 'user' ? "justify-end" : "justify-start"
            )}
          >
            {message.role === 'model' && (
              <Avatar className="h-8 w-8 bg-background">
                <AvatarFallback>
                    <CognitoLogo className="w-5 h-5 text-primary" />
                </AvatarFallback>
              </Avatar>
            )}
            <div
              className={cn(
                "max-w-[75%] rounded-lg p-3 text-sm",
                message.role === 'user'
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted"
              )}
            >
              <p style={{whiteSpace: 'pre-wrap'}}>{message.content}</p>
            </div>
            {message.role === 'user' && (
              <Avatar className="h-8 w-8">
                <AvatarFallback><User className="h-5 w-5" /></AvatarFallback>
              </Avatar>
            )}
          </div>
        ))}
         {isLoading && (
          <div className="flex items-start gap-3 justify-start">
              <Avatar className="h-8 w-8 bg-background">
                <AvatarFallback>
                    <CognitoLogo className="w-5 h-5 text-primary" />
                </AvatarFallback>
              </Avatar>
              <div className="bg-muted rounded-lg p-3 flex items-center">
                  <Loader2 className="h-5 w-5 animate-spin" />
              </div>
          </div>
        )}
      </div>
      <div className="flex items-start gap-2 p-2 border-t">
        <Textarea
          placeholder="Ask about your memories..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isLoading}
          rows={1}
          className="flex-1 resize-none min-h-[40px]"
        />
        <Button onClick={handleSend} disabled={isLoading || !input.trim()} size="icon">
          <Send className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};

export default Chatbot;
