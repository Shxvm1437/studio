'use client';

import { useState, useRef, useEffect } from 'react';
import { useFormState } from 'react-dom';
import { samvednaAssist, SamvednaAssistOutput } from '@/ai/flows/chatbot';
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

type State = {
  data: SamvednaAssistOutput | null;
  error: string | null;
};

const initialState: State = {
  data: null,
  error: null,
};

async function formAction(_prevState: State, formData: FormData): Promise<State> {
  const message = formData.get('message') as string;

  if (!message) {
    return { data: null, error: 'Message cannot be empty.' };
  }

  try {
    const result = await samvednaAssist({ message });
    return { data: result, error: null };
  } catch (e: any) {
    return { data: null, error: e.message || 'An unknown error occurred.' };
  }
}

function ChatContent() {
  const [state, action] = useFormState(formAction, initialState);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (state.error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: state.error,
      });
      // Restore the last user message if there was an error
      if(messages.at(-1)?.role === 'user') {
        setMessages(prev => prev.slice(0, -1));
      }
      setIsSubmitting(false);
    } else if (state.data?.response) {
      setMessages(prev => [...prev, { role: 'assistant', content: state.data!.response }]);
      setIsSubmitting(false);
    }
  }, [state, toast]);

  useEffect(() => {
    // Scroll to the bottom when messages change
    if (scrollAreaRef.current) {
      const viewport = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (viewport) {
        viewport.scrollTop = viewport.scrollHeight;
      }
    }
  }, [messages, isSubmitting]);

  const handleFormSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const message = formData.get('message') as string;

    if (!message.trim()) return;

    setMessages(prev => [...prev, { role: 'user', content: message }]);
    setIsSubmitting(true);
    formRef.current?.reset();
    
    action(formData);
  };

  return (
    <div className="flex flex-col h-[60vh] w-[350px] sm:w-[400px]">
      <div className="p-4 border-b text-center">
        <h3 className="font-medium font-headline">SAMVEDNA Assist</h3>
        <p className="text-xs text-muted-foreground">Your AI Companion</p>
      </div>
      <ScrollArea className="flex-1 p-4" ref={scrollAreaRef}>
        <div className="space-y-4">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center text-center text-muted-foreground h-full pt-16">
                <Bot className="w-10 h-10 mb-2" />
                <p className="text-sm font-medium">Hello! I'm here to help.</p>
                <p className='text-xs'>Ask me anything!</p>
            </div>
          )}
          {messages.map((message, index) => (
            <div key={index} className={cn('flex items-start gap-3', message.role === 'user' ? 'justify-end' : 'justify-start')}>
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
           {isSubmitting && (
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
            name="message"
            placeholder="Ask anything..."
            autoComplete="off"
            disabled={isSubmitting}
            className="h-9"
          />
          <Button type="submit" size="icon" className="h-9 w-9" disabled={isSubmitting}>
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
