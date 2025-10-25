'use client';

import { useFormState } from 'react-dom';
import { improveSignLanguageTranslationAccuracy, ImproveSignLanguageTranslationAccuracyOutput } from '@/ai/flows/improve-sign-language-translation-accuracy';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useEffect, useRef, useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Sparkles, Bot, CircleDashed } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

type State = {
  data: ImproveSignLanguageTranslationAccuracyOutput | null;
  error: string | null;
};

const initialState: State = {
  data: null,
  error: null,
};

async function formAction(_prevState: State, formData: FormData): Promise<State> {
  const gesture = formData.get('gesture') as string;
  const context = formData.get('context') as string;
  const previousTranslations = formData.getAll('previousTranslations').map(String).filter(Boolean);

  if (!gesture || !context) {
    return { data: null, error: 'Gesture and Context are required.' };
  }
  
  try {
    const result = await improveSignLanguageTranslationAccuracy({
      signLanguageGesture: gesture,
      context: context,
      previousTranslations: previousTranslations,
    });
    return { data: result, error: null };
  } catch (e: any) {
    return { data: null, error: e.message || 'An unknown error occurred.' };
  }
}

function SubmitButton({ isSubmitting }: { isSubmitting: boolean }) {
  return (
    <Button type="submit" className="w-full" disabled={isSubmitting}>
      {isSubmitting ? (
        <CircleDashed className="mr-2 animate-spin" />
      ) : (
        <Sparkles className="mr-2" />
      )}
      Improve Translation
    </Button>
  );
}

export function ImproveTranslationForm() {
  const [state, action] = useFormState(formAction, initialState);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: state.error,
      });
    } else if (state.data) {
        toast({
            title: 'Success!',
            description: 'AI has provided an improved translation.',
        });
        formRef.current?.reset();
    }
    setIsSubmitting(false);
  }, [state, toast]);
  
  const handleFormSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    const formData = new FormData(event.currentTarget);
    action(formData);
  };


  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <form ref={formRef} onSubmit={handleFormSubmit}>
          <CardHeader>
            <CardTitle className="font-headline">Improve AI Translation</CardTitle>
            <CardDescription>
              Help us improve translation accuracy by providing context for ambiguous gestures.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="gesture">Sign Language Gesture</Label>
              <Textarea id="gesture" name="gesture" placeholder="Describe the gesture, e.g., 'Hand moving in a circular motion near the head.'" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="context">Context</Label>
              <Textarea id="context" name="context" placeholder="Describe the situation, e.g., 'Discussing future plans with a friend.'" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="previousTranslations">Previous Translations (optional)</Label>
              <Input id="previousTranslations" name="previousTranslations" placeholder="e.g., 'Thinking', 'Confused'"/>
            </div>
          </CardContent>
          <CardFooter>
            <SubmitButton isSubmitting={isSubmitting} />
          </CardFooter>
        </form>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="font-headline flex items-center gap-2"><Bot /> AI Analysis</CardTitle>
          <CardDescription>The improved translation will appear here.</CardDescription>
        </CardHeader>
        <CardContent>
          {isSubmitting ? (
             <div className="flex flex-col items-center justify-center text-center text-muted-foreground h-48 border-2 border-dashed rounded-lg">
                <CircleDashed className="w-8 h-8 mb-2 animate-spin" />
                <p>Analyzing...</p>
             </div>
          ) : state.data ? (
            <div className="space-y-4">
              <div>
                <Label className="text-xs text-muted-foreground">Improved Translation</Label>
                <p className="text-lg font-semibold">"{state.data.improvedTranslation}"</p>
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">Confidence Level</Label>
                <div className="flex items-center gap-2">
                   <Badge variant={ (state.data.confidenceLevel ?? 0) > 0.8 ? 'default' : 'secondary' }>{((state.data.confidenceLevel ?? 0) * 100).toFixed(0)}%</Badge>
                </div>
              </div>
              {state.data.disambiguationNotes && (
                 <div>
                    <Label className="text-xs text-muted-foreground">Disambiguation Notes</Label>
                    <p className="text-sm text-muted-foreground italic">"{state.data.disambiguationNotes}"</p>
                 </div>
              )}
            </div>
          ) : (
             <div className="flex flex-col items-center justify-center text-center text-muted-foreground h-48 border-2 border-dashed rounded-lg">
                <p>Waiting for input...</p>
             </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
