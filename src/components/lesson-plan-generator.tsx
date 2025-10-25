'use client';

import { useState, useTransition } from 'react';
import { generateSignLanguageLessonPlan } from '@/ai/flows/generate-sign-language-lesson-plan';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Bot, CircleDashed, Sparkles } from 'lucide-react';
import { ScrollArea } from './ui/scroll-area';

const GenerateSignLanguageLessonPlanInputSchema = z.object({
  topic: z.string().min(3, { message: 'Topic must be at least 3 characters long.' }).describe('The topic of the sign language lesson. e.g., "Food and Drink"'),
  objectives: z.string().min(10, { message: 'Objectives must be at least 10 characters long.' }).describe('The desired learning objectives for the lesson. e.g., "Students will be able to sign 10 different food items."'),
});

type LessonPlanGeneratorProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function LessonPlanGenerator({ open, onOpenChange }: LessonPlanGeneratorProps) {
  const [isPending, startTransition] = useTransition();
  const [lessonPlan, setLessonPlan] = useState<string | null>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof GenerateSignLanguageLessonPlanInputSchema>>({
    resolver: zodResolver(GenerateSignLanguageLessonPlanInputSchema),
    defaultValues: {
      topic: '',
      objectives: '',
    },
  });

  async function onSubmit(values: z.infer<typeof GenerateSignLanguageLessonPlanInputSchema>) {
    setLessonPlan(null);
    startTransition(async () => {
      try {
        const result = await generateSignLanguageLessonPlan(values);
        if (result.lessonPlan) {
          setLessonPlan(result.lessonPlan);
        } else {
          throw new Error('The AI did not return a lesson plan.');
        }
      } catch (e: any) {
        toast({
          variant: 'destructive',
          title: 'Generation Error',
          description: e.message || 'Could not generate lesson plan.',
        });
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-headline flex items-center gap-2">
            <Bot /> AI Lesson Plan Generator
          </DialogTitle>
          <DialogDescription>
            Create a custom sign language lesson plan in seconds. Just provide a topic and objectives.
          </DialogDescription>
        </DialogHeader>
        <div className="grid lg:grid-cols-2 gap-6 mt-4 max-h-[70vh]">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="topic"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Lesson Topic</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Everyday Greetings" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="objectives"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Learning Objectives</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="e.g., Students will learn to sign 'hello', 'goodbye', and 'thank you'."
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={isPending}>
                {isPending ? (
                    <CircleDashed className="mr-2 animate-spin" />
                ) : (
                    <Sparkles className="mr-2" />
                )}
                Generate Lesson Plan
              </Button>
            </form>
          </Form>

          <ScrollArea className="h-[45vh] lg:h-auto">
            <div className="p-4 border rounded-lg bg-muted/50 min-h-full">
                <h3 className="font-semibold mb-2">Generated Plan:</h3>
                {isPending ? (
                    <div className="flex flex-col items-center justify-center text-center text-muted-foreground h-48">
                        <CircleDashed className="w-8 h-8 mb-2 animate-spin" />
                        <p>Generating your lesson plan...</p>
                    </div>
                ) : lessonPlan ? (
                    <div
                        className="prose prose-sm dark:prose-invert"
                        dangerouslySetInnerHTML={{ __html: lessonPlan.replace(/\n/g, '<br />') }}
                    />
                ) : (
                    <div className="flex flex-col items-center justify-center text-center text-muted-foreground h-48">
                        <p>Your lesson plan will appear here.</p>
                    </div>
                )}
            </div>
          </ScrollArea>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
