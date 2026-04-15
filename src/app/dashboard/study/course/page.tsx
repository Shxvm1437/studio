
'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { CheckCircle, Zap, GraduationCap, ArrowLeft, PlayCircle, Video, ChevronRight } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import appData from '@/lib/app-data.json';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';

type Lesson = {
  id: string;
  title: string;
  url: string;
};

type Module = {
  id: string;
  title: string;
  description?: string;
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
  const [activeModule, setActiveModule] = useState<Module | null>(null);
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
        progress: isEnrolled ? 35 : 0,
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
      <div className="space-y-6 animate-in fade-in duration-500 pb-10">
        <div className="flex items-center gap-4 border-b pb-6">
          <Button variant="outline" size="icon" onClick={() => setSelectedCourse(null)} className="rounded-full">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold font-headline">{selectedCourse.levelTitle}</h1>
            <p className="text-muted-foreground">{selectedCourse.levelSubtitle}</p>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-4">
          <div className="lg:col-span-3 space-y-6">
            <div className="grid gap-6 sm:grid-cols-2">
              {selectedCourse.modules && selectedCourse.modules.length > 0 ? (
                selectedCourse.modules.map((module, mIndex) => (
                  <Card 
                    key={module.id} 
                    className="group cursor-pointer hover:border-primary/50 transition-all hover:shadow-lg border-2"
                    onClick={() => setActiveModule(module)}
                  >
                    <CardHeader className="p-6">
                      <div className="flex justify-between items-start mb-4">
                        <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center font-bold text-primary text-xl">
                          {mIndex + 1}
                        </div>
                        <Badge variant="secondary" className="bg-primary/5 text-primary border-none">
                          {module.lessons.length} Lessons
                        </Badge>
                      </div>
                      <CardTitle className="text-xl font-bold font-headline group-hover:text-primary transition-colors">
                        {module.title}
                      </CardTitle>
                      <CardDescription className="line-clamp-2 mt-2">
                        {module.description || "Master the foundational concepts of this learning module with detailed instructional materials."}
                      </CardDescription>
                    </CardHeader>
                    <CardFooter className="px-6 pb-6 pt-0">
                      <Button variant="ghost" className="w-full justify-between px-0 hover:bg-transparent text-primary font-bold">
                        Start Learning
                        <ChevronRight className="w-4 h-4" />
                      </Button>
                    </CardFooter>
                  </Card>
                ))
              ) : (
                <div className="col-span-full text-center py-20 border-2 border-dashed rounded-3xl bg-muted/20">
                  <Video className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-20" />
                  <p className="text-muted-foreground font-medium">Modules for this batch are being prepared.</p>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <Card className="sticky top-4 border-2 shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg font-headline">Overall Progress</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-muted-foreground uppercase tracking-wider">Completion</span>
                    <span className="text-primary">{selectedCourse.progress}%</span>
                  </div>
                  <Progress value={selectedCourse.progress} className="h-2" />
                </div>
                <div className="pt-4 space-y-3 border-t border-primary/5">
                  <h4 className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest">Skills Covered</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedCourse.subjects.map((s) => (
                      <Badge key={s} variant="secondary" className="px-3 py-1 bg-muted/50 border-none text-[10px]">{s}</Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
              <CardFooter className="pt-0">
                <Button className="w-full bg-primary/10 text-primary hover:bg-primary hover:text-white" variant="ghost">Download Syllabus</Button>
              </CardFooter>
            </Card>
          </div>
        </div>

        {/* Lessons Dialog for the Active Module */}
        <Dialog open={!!activeModule} onOpenChange={() => setActiveModule(null)}>
          <DialogContent className="sm:max-w-2xl max-h-[85vh] flex flex-col p-0 overflow-hidden">
            <DialogHeader className="p-6 border-b bg-muted/30">
              <DialogTitle className="text-2xl font-headline">{activeModule?.title}</DialogTitle>
              <p className="text-sm text-muted-foreground">{activeModule?.description}</p>
            </DialogHeader>
            <ScrollArea className="flex-1 p-6">
              <div className="space-y-3 pr-4">
                {activeModule?.lessons && activeModule.lessons.length > 0 ? (
                  activeModule.lessons.map((lesson) => (
                    <div 
                      key={lesson.id} 
                      className="flex items-center justify-between p-4 rounded-xl border-2 bg-card hover:bg-accent transition-all cursor-pointer group"
                      onClick={() => setActiveVideo(lesson)}
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary transition-colors">
                          <PlayCircle className="w-5 h-5 text-primary group-hover:text-white" />
                        </div>
                        <div className="max-w-[300px]">
                          <p className="text-sm font-bold group-hover:text-primary transition-colors line-clamp-1">{lesson.title}</p>
                          <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-tighter">Video Tutorial • Universal ISL</p>
                        </div>
                      </div>
                      <Badge variant="outline" className="text-[9px] border-primary/20 text-primary uppercase font-bold">Watch Now</Badge>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-10 opacity-50">
                    <p className="text-sm italic">Lessons are coming soon.</p>
                  </div>
                )}
              </div>
            </ScrollArea>
          </DialogContent>
        </Dialog>

        {/* Video Player Dialog */}
        <Dialog open={!!activeVideo} onOpenChange={() => setActiveVideo(null)}>
          <DialogContent className="sm:max-w-4xl p-0 overflow-hidden bg-black border-none shadow-2xl">
            <DialogHeader className="sr-only">
              <DialogTitle>{activeVideo?.title}</DialogTitle>
            </DialogHeader>
            <div className="aspect-video w-full bg-black">
              {activeVideo && (
                activeVideo.url.includes('youtube.com') || activeVideo.url.includes('youtu.be') ? (
                  <iframe 
                    src={activeVideo.url} 
                    className="w-full h-full border-none"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
                    allowFullScreen
                  />
                ) : (
                  <video 
                    src={activeVideo.url} 
                    className="w-full h-full" 
                    controls 
                    autoPlay 
                  />
                )
              )}
            </div>
            <div className="p-6 bg-background flex flex-col sm:flex-row justify-between items-center gap-4">
              <div>
                <h3 className="font-bold text-xl">{activeVideo?.title}</h3>
                <p className="text-sm text-muted-foreground">Certified ISL Instructional Demonstration</p>
              </div>
              <Button onClick={() => setActiveVideo(null)} className="rounded-full px-8">Mark as Complete</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-10">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-primary/10 pb-6">
        <div className="space-y-1">
          <h1 className="text-4xl font-bold font-headline tracking-tight text-primary">Universal Batches</h1>
          <p className="text-muted-foreground text-lg italic">Universal certification levels for professional sign language mastery.</p>
        </div>
      </div>

      <div className="grid gap-8 sm:grid-cols-2 xl:grid-cols-4">
        {allCourses.map((course) => (
          <Card key={course.id} className="flex flex-col overflow-hidden border-2 border-primary/5 hover:border-primary/30 hover:shadow-xl transition-all duration-300 group">
            <CardHeader className="p-0 relative">
              <div className="relative aspect-[4/3] overflow-hidden">
                <Image
                  src={course.imageUrl}
                  alt={course.levelTitle}
                  data-ai-hint={course.imageHint}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-110"
                />
                 {course.isEnrolled && (
                    <div className="absolute inset-0 bg-primary/20 backdrop-blur-[1px] flex items-center justify-center">
                        <div className="bg-white/90 p-3 rounded-full shadow-2xl">
                          <CheckCircle className="w-10 h-10 text-primary" />
                        </div>
                    </div>
                )}
              </div>
            </CardHeader>
            <CardContent className="p-6 flex-grow space-y-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <GraduationCap className="w-5 h-5 text-primary" />
                  <span className="text-[10px] font-black text-primary uppercase tracking-[0.2em]">{course.levelSubtitle}</span>
                </div>
                <CardTitle className="font-headline text-2xl font-bold">
                  {course.levelTitle}
                </CardTitle>
              </div>
              <p className="text-sm text-muted-foreground line-clamp-3 leading-relaxed">
                {course.description}
              </p>
              <div className="flex flex-wrap gap-1.5 pt-2">
                {course.subjects.map((sub) => (
                  <Badge key={sub} variant="secondary" className="text-[9px] px-2 py-0 bg-muted/50 text-muted-foreground font-bold border-none uppercase">
                    {sub}
                  </Badge>
                ))}
              </div>
            </CardContent>
            <CardFooter className="p-6 pt-0 flex flex-col items-start gap-4">
              {course.isEnrolled ? (
                <div className="w-full space-y-3">
                  <div className="flex justify-between items-end">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Progress</span>
                    <span className="text-xs font-black text-primary">{course.progress}%</span>
                  </div>
                  <Progress value={course.progress} className="h-1.5 w-full bg-primary/10" />
                  <Button className="w-full font-bold h-11 rounded-xl shadow-lg shadow-primary/10" onClick={() => handleContinueLearning(course)}>
                    Continue Learning
                  </Button>
                </div>
              ) : (
                <Button className="w-full font-bold h-11 rounded-xl shadow-md bg-primary/10 text-primary hover:bg-primary hover:text-white border-none" onClick={() => handleEnroll(course.id)}>
                  <Zap className="mr-2 h-4 w-4" />
                  Enroll in Batch
                </Button>
              )}
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
