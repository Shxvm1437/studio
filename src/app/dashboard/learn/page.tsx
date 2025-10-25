'use client';

import { useState } from 'react';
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
import { PlaceHolderImages, ImagePlaceholder } from '@/lib/placeholder-images';
import Image from 'next/image';
import { BookPlus, CheckCircle, PlayCircle } from 'lucide-react';
import { LessonPlanGenerator } from '@/components/lesson-plan-generator';

type Lesson = {
  title: string;
  progress: number;
  imageId: string;
  description: string;
};

const lessonsData = [
  {
    category: 'The Basics',
    progress: 75,
    lessons: [
      {
        title: 'The ASL Alphabet',
        progress: 100,
        imageId: 'learn-alphabet',
        description: 'Learn to sign all 26 letters of the American Sign Language alphabet.',
      },
      {
        title: 'Numbers 1-10',
        progress: 100,
        imageId: 'learn-alphabet',
        description: 'Master the signs for numbers from one to ten.',
      },
      {
        title: 'Basic Greetings',
        progress: 50,
        imageId: 'learn-greetings',
        description: "Discover how to say 'hello', 'goodbye', and other common greetings.",
      },
      {
        title: 'Colors',
        progress: 25,
        imageId: 'learn-phrases',
        description: 'Learn the signs for primary colors.',
      },
    ],
  },
  {
    category: 'Conversation Starters',
    progress: 20,
    lessons: [
      {
        title: 'Introducing Yourself',
        progress: 80,
        imageId: 'learn-greetings',
        description: 'Learn how to sign your name and introduce yourself to others.',
      },
      {
        title: 'Asking Questions',
        progress: 0,
        imageId: 'learn-phrases',
        description: "Learn to ask 'who', 'what', 'where', 'when', and 'why'.",
      },
      {
        title: 'Family Members',
        progress: 0,
        imageId: 'learn-greetings',
        description: "Learn the signs for mother, father, sister, brother, and more.",
      },
    ],
  },
  {
    category: 'Everyday Life',
    progress: 0,
    lessons: [
      {
        title: 'Food and Drink',
        progress: 0,
        imageId: 'learn-phrases',
        description: 'Learn how to sign common food and drink items.',
      },
      {
        title: 'Around the House',
        progress: 0,
        imageId: 'learn-phrases',
        description: 'Learn signs for objects and rooms in a house.',
      },
      {
        title: 'Daily Activities',
        progress: 0,
        imageId: 'learn-phrases',
        description: 'Learn to sign about your daily routine.',
      },
    ],
  },
];


export default function LearnPage() {
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [isGeneratorOpen, setIsGeneratorOpen] = useState(false);

  const selectedLessonImage = PlaceHolderImages.find(
    (img) => img.id === selectedLesson?.imageId
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex-1">
          <h1 className="text-2xl font-bold font-headline">Interactive Learning</h1>
          <p className="text-muted-foreground">
            Master sign language at your own pace with our structured lessons.
          </p>
        </div>
         <Button onClick={() => setIsGeneratorOpen(true)}>
            <BookPlus className="mr-2" /> Create Lesson Plan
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
                {category.lessons.map((lesson, lessonIndex) => {
                  const lessonImage = PlaceHolderImages.find(
                    (img) => img.id === lesson.imageId
                  );
                  return (
                    <Card
                      key={lessonIndex}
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

      <Dialog open={!!selectedLesson} onOpenChange={() => setSelectedLesson(null)}>
        <DialogContent className="sm:max-w-2xl">
            {selectedLesson && (
                <>
                <DialogHeader>
                    <DialogTitle className="text-2xl font-headline">{selectedLesson.title}</DialogTitle>
                    <DialogDescription>{selectedLesson.description}</DialogDescription>
                </DialogHeader>
                <div className="my-4">
                    <div className="aspect-video bg-muted rounded-lg relative overflow-hidden">
                        {selectedLessonImage && (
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
                    <Button onClick={() => setSelectedLesson(null)} variant="outline">Close</Button>
                    <Button>
                        <PlayCircle className="mr-2"/>
                        Start Lesson
                    </Button>
                </DialogFooter>
                </>
            )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
