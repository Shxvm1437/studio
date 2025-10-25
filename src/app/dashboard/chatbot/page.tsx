'use client';

import { useState, useRef, useEffect } from 'react';
import { useFormState } from 'react-dom';
import { samvednaAssist, SamvednaAssistOutput } from '@/ai/flows/chatbot';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Send, CircleDashed, Bot, User } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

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

export default function ChatbotPage() {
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
      setMessages(prev => prev.slice(0, -1));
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
  }, [messages]);

  const handleFormSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const message = formData.get('message') as string;

    if (!message.trim()) return;

    setMessages(prev => [...prev, { role: 'user', content: message }]);
    setIsSubmitting(true);
    formRef.current?.reset();
    
    // We need to pass a synthetic previous state to the action
    const previousState: State = { data: null, error: null };
    action(formData);
  };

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
              {messages.length === 0 && (
                <div className="flex flex-col items-center justify-center text-center text-muted-foreground h-full pt-16">
                    <Bot className="w-12 h-12 mb-4" />
                    <p className="text-lg font-medium">Hello! I'm SAMVEDNA Assist.</p>
                    <p>How can I help you today?</p>
                </div>
              )}
              {messages.map((message, index) => (
                <div key={index} className={`flex items-start gap-3 ${message.role === 'user' ? 'justify-end' : ''}`}>
                  {message.role === 'assistant' && (
                    <Avatar className="w-8 h-8 border">
                      <AvatarFallback><Bot size={18} /></AvatarFallback>
                    </Avatar>
                  )}
                  <div className={`rounded-lg p-3 max-w-[80%] ${message.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                    <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                  </div>
                  {message.role === 'user' && (
                    <Avatar className="w-8 h-8 border">
                      <AvatarFallback><User size={18} /></AvatarFallback>
                    </Avatar>
                  )}
                </div>
              ))}
               {isSubmitting && (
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
                name="message"
                placeholder="Ask me anything..."
                autoComplete="off"
                disabled={isSubmitting}
              />
              <Button type="submit" size="icon" disabled={isSubmitting}>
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
