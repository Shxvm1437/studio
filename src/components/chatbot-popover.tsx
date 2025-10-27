'use client';

import { useState, useRef, useEffect, useTransition } from 'react';
import { samvednaAssist } from '@/ai/flows/chatbot';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Send, CircleDashed, Bot, User, MessageSquare } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

type Message = {
  role: 'user' | 'assistant';
  content: string;
};

const suggestedQuestions = [
    "How do I sign 'help'?",
    "Give me ideas for a fun practice game.",
    "Explain my child's progress.",
];


function ChatContent() {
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
    <div className="flex flex-col h-[70vh] w-[400px] sm:w-[450px]">
      <div className="p-4 border-b text-center">
        <h3 className="font-medium font-headline">SAMVEDNA Assist</h3>
        <p className="text-xs text-muted-foreground">Your AI Companion</p>
      </div>
      <ScrollArea className="flex-1 p-4" ref={scrollAreaRef}>
        <div className="space-y-4">
          {messages.length === 0 && !isPending && (
             <div className="space-y-4">
                <div className={cn('flex items-start gap-3')}>
                    <Avatar className="w-7 h-7 border">
                    <AvatarFallback><Bot size={16} /></AvatarFallback>
                    </Avatar>
                    <div className={cn('rounded-lg p-2.5 max-w-[85%] text-sm bg-muted')}>
                        <p className="whitespace-pre-wrap">Hello! I'm here to help. How can I assist you today?</p>
                    </div>
                </div>
                 <div className='flex flex-col gap-2 w-full pl-10'>
                    {suggestedQuestions.map((q, i) => (
                    <Button 
                        key={i} 
                        variant="outline" 
                        size="sm"
                        className="text-left justify-start h-auto py-2"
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
                <Avatar className="w-7 h-7 border">
                  <AvatarFallback><Bot size={16} /></AvatarFallback>
                </Avatar>
              )}
              <div className={cn('rounded-lg p-2.5 max-w-[85%] text-sm', message.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted')}>
                <p className="whitespace-pre-wrap">{message.content}</p>
              </div>
              {message.role === 'user' && (
                <Avatar className="w-7 h-7 border">
                  <AvatarFallback><User size={16} /></AvatarFallback>
                </Avatar>
              )}
            </div>
          ))}
           {isPending && (
            <div className="flex items-start gap-3">
                <Avatar className="w-7 h-7 border">
                  <AvatarFallback><Bot size={16} /></AvatarFallback>
                </Avatar>
                <div className="rounded-lg p-3 bg-muted flex items-center">
                    <CircleDashed className="w-4 h-4 animate-spin" />
                </div>
            </div>
           )}
        </div>
      </ScrollArea>
      <div className="p-3 border-t">
        <form onSubmit={handleFormSubmit} ref={formRef} className="flex items-center gap-2">
          <Input
            ref={inputRef}
            name="message"
            placeholder="Ask anything..."
            autoComplete="off"
            disabled={isPending}
            className="h-9"
          />
          <Button type="submit" size="icon" className="h-9 w-9" disabled={isPending}>
            <Send className="w-4 h-4" />
            <span className="sr-only">Send</span>
          </Button>
        </form>
      </div>
    </div>
  )
}


export function ChatbotPopover() {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button size="lg" className="fixed bottom-6 right-6 rounded-full w-16 h-16 shadow-lg">
            <MessageSquare className="w-8 h-8" />
            <span className="sr-only">Open AI Assistant</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="p-0 border-0" side="top" align="end">
        <ChatContent />
      </PopoverContent>
    </Popover>
  );
}
