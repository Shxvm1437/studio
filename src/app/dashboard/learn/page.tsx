
'use client';

import { useState, useMemo, useTransition, useEffect } from 'react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import Image from 'next/image';
import { BookPlus, CheckCircle, PlayCircle, Video, CircleDashed } from 'lucide-react';
import { LessonPlanGenerator } from '@/components/lesson-plan-generator';
import appData from '@/lib/app-data.json';
import { textToSignVideo } from '@/ai/flows/text-to-sign-video';
import { useToast } from '@/hooks/use-toast';
import { useUser, useFirestore, useCollection, useMemoFirebase, setDocumentNonBlocking } from '@/firebase';
import { collection, doc } from 'firebase/firestore';
import { useLanguage } from "@/components/language-provider";
import { translateDashboardContent } from '@/ai/flows/translate-dashboard';

const defaultContent = {
    title: "Interactive Learning",
    subtitle: "Master sign language at your own pace with our structured lessons.",
    createPlan: "Create Lesson Plan",
    loading: "Loading lesson...",
    close: "Close",
    startLesson: "Start Lesson",
    lessonCompleted: "Lesson Completed",
    watchAgain: "Watch Again",
    generating: "Generating video...",
    progress: "Progress"
};

type Lesson = {
  id: string;
  title: string;
  progress: number;
  imageId: string;
  description: string;
  completed: boolean;
  videoUrl?: string;
};

type LessonCategory = {
  category: string;
  progress: number;
  lessons: Lesson[];
}

export default function LearnPage() {
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [isGeneratorOpen, setIsGeneratorOpen] = useState(false);
  const [isTranslating, startTranslation] = useTransition();
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const { toast } = useToast();
  const { user } = useUser();
  const firestore = useFirestore();
  const { language } = useLanguage();
  const [translatedContent, setTranslatedContent] = useState(defaultContent);

  useEffect(() => {
    if (language === 'English') {
        setTranslatedContent(defaultContent);
        return;
    }

    startTranslation(async () => {
        const result = await translateDashboardContent({
            contentToTranslate: defaultContent,
            targetLanguage: language
        });
        setTranslatedContent(result as typeof defaultContent);
    });
  }, [language]);

  const userProgressRef = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return collection(firestore, `users/${user.uid}/userProgress`);
  }, [user, firestore]);

  const { data: userProgress, isLoading: isProgressLoading } = useCollection(userProgressRef);

  const lessonsData: LessonCategory[] = useMemo(() => {
    const progressMap = new Map(userProgress?.map(p => [p.lessonId, p.completed]));

    return appData.lessonsData.map(category => {
      const lessonsWithProgress = category.lessons.map(lesson => ({
        ...lesson,
        completed: progressMap.get(lesson.id) || false,
        progress: progressMap.has(lesson.id) ? 100 : 0,
      }));

      const categoryProgress = Math.round(
        lessonsWithProgress.filter(l => l.completed).length / lessonsWithProgress.length * 100
      );

      return {
        ...category,
        lessons: lessonsWithProgress,
        progress: categoryProgress,
      };
    });
  }, [userProgress]);
  
  const selectedLessonImage = PlaceHolderImages.find(
    (img) => img.id === selectedLesson?.imageId
  );
  
  const handleStartLesson = () => {
    if (!selectedLesson || !user || !firestore) return;
    
    setVideoUrl(null);
    startTranslation(async () => {
      try {
        // Check if the lesson has a pre-defined video URL (like Cloudinary or YouTube)
        if (selectedLesson.videoUrl) {
          setVideoUrl(selectedLesson.videoUrl);
        } else {
          const result = await textToSignVideo(`Lesson: ${selectedLesson.title}.`);
          if (result?.video) {
            setVideoUrl(result.video);
          }
        }
        
        // Save progress to Firestore
        const progressDocRef = doc(firestore, `users/${user.uid}/userProgress/${selectedLesson.id}`);
        setDocumentNonBlocking(progressDocRef, { 
          lessonId: selectedLesson.id,
          completed: true,
          startedAt: new Date().toISOString()
        }, { merge: true });

      } catch (e: any) {
        console.error(e);
        toast({
          variant: 'destructive',
          title: 'Lesson Error',
          description: e.message || 'Could not load lesson video.',
        });
      }
    });
  };

  const handleDialogClose = () => {
    setSelectedLesson(null);
    setVideoUrl(null);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex-1">
          <h1 className="text-2xl font-bold font-headline">{translatedContent.title}</h1>
          <p className="text-muted-foreground">
            {translatedContent.subtitle}
          </p>
        </div>
         <Button onClick={() => setIsGeneratorOpen(true)}>
            <BookPlus className="mr-2" /> {translatedContent.createPlan}
        </Button>
      </div>
      <Accordion
        type="single"
        collapsible
        defaultValue="item-0"
        className="w-full"
      >
        {lessonsData.map((category, index) => (
          <AccordionItem value={`item-${index}`} key={index}>
            <AccordionTrigger className="text-lg font-semibold font-headline hover:no-underline">
              <div className="flex flex-col items-start text-left w-full">
                <span>{category.category}</span>
                <div className="flex items-center gap-2 w-full pr-4 mt-2">
                  <Progress value={category.progress} className="h-2 flex-1" />
                  <span className="text-xs font-normal text-muted-foreground">
                    {category.progress}%
                  </span>
                </div>
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {category.lessons.map((lesson) => {
                  const lessonImage = PlaceHolderImages.find(
                    (img) => img.id === lesson.imageId
                  );
                  return (
                    <Card
                      key={lesson.id}
                      className="overflow-hidden hover:shadow-lg transition-all duration-300 hover:scale-105 cursor-pointer flex flex-col"
                      onClick={() => setSelectedLesson(lesson)}
                    >
                      <div className="relative aspect-video">
                        {lessonImage && (
                          <Image
                            src={lessonImage.imageUrl}
                            alt={lesson.title}
                            data-ai-hint={lessonImage.imageHint}
                            fill
                            className="object-cover"
                          />
                        )}
                         {lesson.progress === 100 && (
                            <div className="absolute inset-0 bg-primary/20 flex items-center justify-center">
                                <CheckCircle className="w-12 h-12 text-white/90" />
                            </div>
                        )}
                      </div>
                      <CardHeader className="pb-2 flex-grow">
                        <CardTitle className="text-base font-headline">
                          {lesson.title}
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="flex items-center gap-2">
                          <Progress value={lesson.progress} className="h-1.5" />
                          <span className="text-xs text-muted-foreground">
                            {lesson.progress}%
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
      
      <LessonPlanGenerator open={isGeneratorOpen} onOpenChange={setIsGeneratorOpen} />

      <Dialog open={!!selectedLesson} onOpenChange={handleDialogClose}>
        <DialogContent className="sm:max-w-2xl">
            {selectedLesson && (
                <>
                <DialogHeader>
                    <DialogTitle className="text-2xl font-headline">{selectedLesson.title}</DialogTitle>
                    <DialogDescription>{selectedLesson.description}</DialogDescription>
                </DialogHeader>
                <div className="my-4">
                    <div className="aspect-video bg-muted rounded-lg relative overflow-hidden flex items-center justify-center border">
                        {isTranslating ? (
                            <div className="flex flex-col items-center text-muted-foreground">
                                <CircleDashed className="w-16 h-16 mb-2 animate-spin" />
                                <p>{translatedContent.loading}</p>
                            </div>
                        ) : videoUrl ? (
                            videoUrl.includes('embed') || videoUrl.includes('youtube.com') || videoUrl.includes('youtu.be') ? (
                              <iframe 
                                src={videoUrl} 
                                className="w-full h-full border-none" 
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
                                allowFullScreen
                              />
                            ) : (
                              <video src={videoUrl} className="w-full h-full object-contain" controls autoPlay loop />
                            )
                        ) : selectedLessonImage && (
                            <Image
                                src={selectedLessonImage.imageUrl}
                                alt={selectedLesson.title}
                                data-ai-hint={selectedLessonImage.imageHint}
                                fill
                                className="object-cover"
                            />
                        )}
                    </div>
                </div>
                <DialogFooter>
                    <Button onClick={handleDialogClose} variant="outline">{translatedContent.close}</Button>
                    <Button onClick={handleStartLesson} disabled={isTranslating}>
                        {isTranslating ? <CircleDashed className="mr-2 animate-spin"/> : <PlayCircle className="mr-2"/>}
                        {isTranslating ? '...' : selectedLesson.completed ? (translatedContent.watchAgain || 'Watch Again') : translatedContent.startLesson}
                    </Button>
                </DialogFooter>
                </>
            )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
