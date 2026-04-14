
'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { CheckCircle, Zap, GraduationCap } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import appData from '@/lib/app-data.json';

type Level = {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  subjects: string[];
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
};

const initialEnrolledCourses = [
    { levelId: 'beginner' },
];

export default function CoursePage() {
  const { levels } = appData.study;
  const [enrolledCourses, setEnrolledCourses] = useState(initialEnrolledCourses);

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
      });
    });
    return courses;
  }, [levels, enrolledCourses]);

  const handleEnroll = (levelId: string) => {
    setEnrolledCourses(prev => [...prev, { levelId }]);
  };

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
                  <Button className="w-full font-bold">Continue Learning</Button>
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
