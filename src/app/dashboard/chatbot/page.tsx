'use client';

import { useState, useRef, useEffect, useTransition } from 'react';
import { samvednaAssist } from '@/ai/flows/chatbot';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Send, CircleDashed, Bot, User } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

type Message = {
  role: 'user' | 'assistant';
  content: string;
};

const suggestedQuestions = [
  "How do I sign 'water'?",
  "Generate a lesson plan for teaching colors.",
  "How can I help my child practice at home?",
];

export default function ChatbotPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isPending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    // Scroll to the bottom when messages change
    if (scrollAreaRef.current) {
      const viewport = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (viewport) {
        viewport.scrollTop = viewport.scrollHeight;
      }
    }
  }, [messages, isPending]);

  const submitMessage = (message: string) => {
    if (!message.trim()) return;

    setMessages(prev => [...prev, { role: 'user', content: message }]);
    
    startTransition(async () => {
      try {
        const result = await samvednaAssist({ message });
        if (result.response) {
            setMessages(prev => [...prev, { role: 'assistant', content: result.response }]);
        } else {
            throw new Error("Received an empty response from the assistant.");
        }
      } catch (e: any) {
        toast({
            variant: 'destructive',
            title: 'Error',
            description: e.message || 'An unknown error occurred.',
        });
        // Remove the optimistic user message if the call fails
        setMessages(prev => {
            const newMessages = [...prev];
            // Find the user message that caused the error and remove it and the potential failed assistant message
             if(newMessages.at(-1)?.role === 'user') {
                newMessages.pop();
            }
            return newMessages;
          });
      }
    });
  }

  const handleFormSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const message = formData.get('message') as string;
    submitMessage(message);
    formRef.current?.reset();
    inputRef.current?.focus();
  };

  const handleSuggestionClick = (question: string) => {
    submitMessage(question);
  }

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)]">
       <div>
        <h1 className="text-2xl font-bold font-headline">SAMVEDNA Assist</h1>
        <p className="text-muted-foreground">Your friendly AI assistant for learning and communication.</p>
      </div>
      <Card className="flex-1 mt-4 flex flex-col">
        <CardContent className="flex-1 p-0 flex flex-col">
          <ScrollArea className="flex-1 p-6" ref={scrollAreaRef}>
            <div className="space-y-6">
              {messages.length === 0 && !isPending && (
                <div className="flex flex-col items-center justify-center text-center text-muted-foreground h-full pt-10">
                    <Avatar className="w-12 h-12 border mb-4">
                      <AvatarFallback><Bot size={32} /></AvatarFallback>
                    </Avatar>
                    <p className="text-lg font-medium">Hello! I'm SAMVEDNA Assist.</p>
                    <p className='mb-4'>How can I help you today?</p>
                    <div className='flex flex-col gap-2 w-full max-w-sm'>
                      {suggestedQuestions.map((q, i) => (
                        <Button 
                          key={i} 
                          variant="outline" 
                          className="text-left justify-start"
                          onClick={() => handleSuggestionClick(q)}
                        >
                          {q}
                        </Button>
                      ))}
                    </div>
                </div>
              )}
              {messages.map((message, index) => (
                <div key={index} className={cn('flex items-start gap-3', message.role === 'user' ? 'justify-end' : '')}>
                  {message.role === 'assistant' && (
                    <Avatar className="w-8 h-8 border">
                      <AvatarFallback><Bot size={18} /></AvatarFallback>
                    </Avatar>
                  )}
                  <div className={cn('rounded-lg p-3 max-w-[80%]', message.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted')}>
                    <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                  </div>
                  {message.role === 'user' && (
                    <Avatar className="w-8 h-8 border">
                      <AvatarFallback><User size={18} /></AvatarFallback>
                    </Avatar>
                  )}
                </div>
              ))}
               {isPending && (
                <div className="flex items-start gap-3">
                    <Avatar className="w-8 h-8 border">
                      <AvatarFallback><Bot size={18} /></AvatarFallback>
                    </Avatar>
                    <div className="rounded-lg p-3 bg-muted flex items-center">
                        <CircleDashed className="w-5 h-5 animate-spin" />
                    </div>
                </div>
               )}
            </div>
          </ScrollArea>
          <div className="p-4 border-t">
            <form onSubmit={handleFormSubmit} ref={formRef} className="flex items-center gap-2">
              <Input
                ref={inputRef}
                name="message"
                placeholder="Ask me anything..."
                autoComplete="off"
                disabled={isPending}
              />
              <Button type="submit" size="icon" disabled={isPending}>
                <Send className="w-4 h-4" />
                <span className="sr-only">Send</span>
              </Button>
            </form>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
