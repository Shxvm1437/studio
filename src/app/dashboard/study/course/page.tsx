
'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { CheckCircle, Zap, GraduationCap, ArrowLeft, PlayCircle, BookOpen, Video } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import appData from '@/lib/app-data.json';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';

type Lesson = {
  id: string;
  title: string;
  url: string;
};

type Module = {
  id: string;
  title: string;
  lessons: Lesson[];
};

type Level = {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  subjects: string[];
  modules?: Module[];
};

type Course = {
  id: string;
  levelTitle: string;
  levelSubtitle: string;
  subjects: string[];
  isEnrolled: boolean;
  progress: number;
  imageUrl: string;
  imageHint: string;
  description: string;
  modules?: Module[];
};

const initialEnrolledCourses = [
    { levelId: 'beginner' },
];

export default function CoursePage() {
  const { levels } = appData.study;
  const [enrolledCourses, setEnrolledCourses] = useState(initialEnrolledCourses);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [activeVideo, setActiveVideo] = useState<Lesson | null>(null);

  const allCourses = useMemo(() => {
    const courses: Course[] = [];
    const placeholderImages = PlaceHolderImages.filter(img => img.id.startsWith('learn-'));

    levels.forEach((level: Level, lIndex: number) => {
      const isEnrolled = enrolledCourses.some(c => c.levelId === level.id);
      const img = placeholderImages[lIndex % placeholderImages.length] || placeholderImages[0];
      
      courses.push({
        id: level.id,
        levelTitle: level.title,
        levelSubtitle: level.subtitle,
        subjects: level.subjects,
        description: level.description,
        isEnrolled,
        progress: isEnrolled ? Math.floor(Math.random() * 40) + 10 : 0,
        imageUrl: img.imageUrl,
        imageHint: img.imageHint,
        modules: level.modules
      });
    });
    return courses;
  }, [levels, enrolledCourses]);

  const handleEnroll = (levelId: string) => {
    setEnrolledCourses(prev => [...prev, { levelId }]);
  };

  const handleContinueLearning = (course: Course) => {
    setSelectedCourse(course);
  };

  if (selectedCourse) {
    return (
      <div className="space-y-6 animate-in fade-in duration-500">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => setSelectedCourse(null)}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold font-headline">{selectedCourse.levelTitle}</h1>
            <p className="text-muted-foreground">{selectedCourse.levelSubtitle}</p>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 font-headline">
                  <BookOpen className="text-primary" />
                  Course Modules
                </CardTitle>
                <CardDescription>Follow the structured learning path to complete the batch.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-8">
                {selectedCourse.modules ? (
                  selectedCourse.modules.map((module, mIndex) => (
                    <div key={module.id} className="space-y-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary">
                          {mIndex + 1}
                        </div>
                        <h3 className="text-xl font-bold font-headline">{module.title}</h3>
                      </div>
                      <div className="grid gap-3 pl-11">
                        {module.lessons.map((lesson, lIndex) => (
                          <div 
                            key={lesson.id} 
                            className="flex items-center justify-between p-4 rounded-xl border bg-card hover:bg-accent transition-colors cursor-pointer group"
                            onClick={() => setActiveVideo(lesson)}
                          >
                            <div className="flex items-center gap-3">
                              <PlayCircle className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
                              <div>
                                <p className="text-sm font-bold">{lesson.title}</p>
                                <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-tighter">Video Lesson • 5 min</p>
                              </div>
                            </div>
                            <Badge variant="outline" className="text-[9px]">START</Badge>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-12 border-2 border-dashed rounded-xl">
                    <Video className="w-12 h-12 text-muted-foreground mx-auto mb-2 opacity-20" />
                    <p className="text-muted-foreground">Modules for this batch are being prepared.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="sticky top-4">
              <CardHeader>
                <CardTitle className="text-lg font-headline">Course Progress</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-bold">
                    <span>COMPLETION</span>
                    <span>{selectedCourse.progress}%</span>
                  </div>
                  <Progress value={selectedCourse.progress} className="h-2" />
                </div>
                <div className="pt-4 space-y-3">
                  <h4 className="text-xs font-bold uppercase text-muted-foreground tracking-widest">Included Skills</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedCourse.subjects.map(s => (
                      <Badge key={s} variant="secondary" className="px-3 py-1">{s}</Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Button className="w-full" variant="outline">Download Syllabus</Button>
              </CardFooter>
            </Card>
          </div>
        </div>

        <Dialog open={!!activeVideo} onOpenChange={() => setActiveVideo(null)}>
          <DialogContent className="sm:max-w-4xl p-0 overflow-hidden bg-black border-none">
            <DialogHeader className="p-4 bg-background border-b sr-only">
              <DialogTitle>{activeVideo?.title}</DialogTitle>
            </DialogHeader>
            <div className="aspect-video w-full bg-black">
              {activeVideo && (
                <video 
                  src={activeVideo.url} 
                  className="w-full h-full" 
                  controls 
                  autoPlay 
                />
              )}
            </div>
            <div className="p-4 bg-background">
              <h3 className="font-bold text-lg">{activeVideo?.title}</h3>
              <p className="text-sm text-muted-foreground">Instructional video for {selectedCourse.levelTitle}</p>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold font-headline">Common Batches</h1>
          <p className="text-muted-foreground">Universal certification batches for all learners.</p>
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4">
        {allCourses.map(course => (
          <Card key={course.id} className="flex flex-col overflow-hidden border-primary/10 hover:shadow-md transition-shadow">
            <CardHeader className="p-0">
              <div className="relative aspect-video">
                <Image
                  src={course.imageUrl}
                  alt={course.levelTitle}
                  data-ai-hint={course.imageHint}
                  fill
                  className="object-cover"
                />
                 {course.isEnrolled && (
                    <div className="absolute inset-0 bg-primary/20 backdrop-blur-[1px] flex items-center justify-center">
                        <CheckCircle className="w-12 h-12 text-white drop-shadow-md" />
                    </div>
                )}
              </div>
            </CardHeader>
            <CardContent className="p-4 flex-grow space-y-3">
              <div>
                <CardTitle className="font-headline text-xl flex items-center gap-2">
                  <GraduationCap className="w-5 h-5 text-primary" />
                  {course.levelTitle}
                </CardTitle>
                <p className="text-xs font-semibold text-primary/70 uppercase tracking-wider mt-1">{course.levelSubtitle}</p>
              </div>
              <p className="text-sm text-muted-foreground line-clamp-2 italic">
                {course.description}
              </p>
              <div className="flex flex-wrap gap-1.5 pt-2">
                {course.subjects.map(sub => (
                  <Badge key={sub} variant="secondary" className="text-[10px] px-2 py-0">
                    {sub}
                  </Badge>
                ))}
              </div>
            </CardContent>
            <CardFooter className="p-4 pt-0 flex flex-col items-start gap-3">
              {course.isEnrolled ? (
                <div className="w-full space-y-2">
                  <div className="flex justify-between text-[10px] font-bold">
                    <span>PROGRESS</span>
                    <span>{course.progress}%</span>
                  </div>
                  <Progress value={course.progress} className="h-1.5 w-full" />
                  <Button className="w-full font-bold" onClick={() => handleContinueLearning(course)}>Continue Learning</Button>
                </div>
              ) : (
                <Button className="w-full font-bold" onClick={() => handleEnroll(course.id)}>
                  <Zap className="mr-2 h-4 w-4" />
                  Enroll Batch
                </Button>
              )}
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
