import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import Image from "next/image";

const lessonsData = [
  {
    category: "The Basics",
    progress: 75,
    lessons: [
      { title: "The ASL Alphabet", progress: 100, imageId: "learn-alphabet" },
      { title: "Numbers 1-10", progress: 100, imageId: "learn-alphabet" },
      { title: "Basic Greetings", progress: 50, imageId: "learn-greetings" },
      { title: "Colors", progress: 25, imageId: "learn-phrases" },
    ],
  },
  {
    category: "Conversation Starters",
    progress: 20,
    lessons: [
      { title: "Introducing Yourself", progress: 80, imageId: "learn-greetings" },
      { title: "Asking Questions", progress: 0, imageId: "learn-phrases" },
      { title: "Family Members", progress: 0, imageId: "learn-greetings" },
    ],
  },
  {
    category: "Everyday Life",
    progress: 0,
    lessons: [
      { title: "Food and Drink", progress: 0, imageId: "learn-phrases" },
      { title: "Around the House", progress: 0, imageId: "learn-phrases" },
      { title: "Daily Activities", progress: 0, imageId: "learn-phrases" },
    ],
  },
];

export default function LearnPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold font-headline">Interactive Learning</h1>
        <p className="text-muted-foreground">Master sign language at your own pace with our structured lessons.</p>
      </div>
      <Accordion type="single" collapsible defaultValue="item-0" className="w-full">
        {lessonsData.map((category, index) => (
          <AccordionItem value={`item-${index}`} key={index}>
            <AccordionTrigger className="text-lg font-semibold font-headline hover:no-underline">
              <div className="flex flex-col items-start text-left w-full">
                <span>{category.category}</span>
                <div className="flex items-center gap-2 w-full pr-4 mt-2">
                  <Progress value={category.progress} className="h-2 flex-1" />
                  <span className="text-xs font-normal text-muted-foreground">{category.progress}%</span>
                </div>
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {category.lessons.map((lesson, lessonIndex) => {
                  const lessonImage = PlaceHolderImages.find(img => img.id === lesson.imageId);
                  return (
                    <Card key={lessonIndex} className="overflow-hidden hover:shadow-lg transition-all duration-300 hover:scale-105 cursor-pointer">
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
                      </div>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-base font-headline">{lesson.title}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="flex items-center gap-2">
                          <Progress value={lesson.progress} className="h-1.5" />
                          <span className="text-xs text-muted-foreground">{lesson.progress}%</span>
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
    </div>
  );
}
