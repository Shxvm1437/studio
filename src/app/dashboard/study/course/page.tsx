
'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { CheckCircle, Zap } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import appData from '@/lib/app-data.json';

type Subject = string;
type Board = string;

type Course = {
  id: string;
  grade: number;
  board: Board;
  subjects: Subject[];
  isEnrolled: boolean;
  progress: number;
  imageUrl: string;
  imageHint: string;
};

const initialEnrolledCourses = [
    { grade: 3, board: 'State Board' },
    { grade: 5, board: 'NIOS' },
];

export default function CoursePage() {
  const { boards, subjectsByGrade } = appData.courses;
  const [enrolledCourses, setEnrolledCourses] = useState(initialEnrolledCourses);

  const allCourses = useMemo(() => {
    const courses: Course[] = [];
    const placeholderImage = PlaceHolderImages.find(img => img.id === 'learn-phrases');

    for (const board of boards) {
      for (let grade = 1; grade <= 10; grade++) {
        const isEnrolled = enrolledCourses.some(c => c.grade === grade && c.board === board);
        courses.push({
          id: `${board.toLowerCase().replace(' ', '-')}-grade-${grade}`,
          grade,
          board,
          subjects: (subjectsByGrade as Record<string, Subject[]>)[grade] || [],
          isEnrolled,
          progress: isEnrolled ? Math.floor(Math.random() * 80) + 10 : 0,
          imageUrl: placeholderImage?.imageUrl || 'https://picsum.photos/seed/course/600/400',
          imageHint: placeholderImage?.imageHint || 'learning',
        });
      }
    }
    return courses;
  }, [boards, subjectsByGrade, enrolledCourses]);
    
  const [boardFilter, setBoardFilter] = useState<Board | 'All'>('All');

  const filteredCourses = useMemo(() => {
    return allCourses
      .filter(course => boardFilter === 'All' || course.board === boardFilter)
      .sort((a, b) => a.grade - b.grade);
  }, [allCourses, boardFilter]);

  const handleEnroll = (grade: number, board: Board) => {
    setEnrolledCourses(prev => [...prev, { grade, board }]);
  };


  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold font-headline">Course Batches</h1>
        <p className="text-muted-foreground">Browse and enroll in grade-specific batches for your board.</p>
      </div>

      <div className="flex justify-end">
        <Select onValueChange={(value) => setBoardFilter(value as Board | 'All')} defaultValue="All">
          <SelectTrigger className="w-full sm:w-[200px]">
            <SelectValue placeholder="Filter by board" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="All">All Boards</SelectItem>
            {boards.map(board => (
              <SelectItem key={board} value={board}>{board}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filteredCourses.map(course => (
          <Card key={course.id} className="flex flex-col overflow-hidden">
            <CardHeader className="p-0">
              <div className="relative aspect-video">
                <Image
                  src={course.imageUrl}
                  alt={`Grade ${course.grade} - ${course.board}`}
                  data-ai-hint={course.imageHint}
                  fill
                  className="object-cover"
                />
                 {course.isEnrolled && (
                    <div className="absolute inset-0 bg-primary/20 flex items-center justify-center">
                        <CheckCircle className="w-12 h-12 text-white/90" />
                    </div>
                )}
              </div>
            </CardHeader>
            <CardContent className="p-4 flex-grow">
              <Badge variant="secondary" className="mb-2">{course.board}</Badge>
              <CardTitle className="font-headline text-lg mb-2">Grade {course.grade}</CardTitle>
              <CardDescription className="text-xs">
                Includes: {course.subjects.join(', ')}
              </CardDescription>
            </CardContent>
            <CardFooter className="p-4 pt-0 flex flex-col items-start gap-3">
              {course.isEnrolled ? (
                <>
                  <Progress value={course.progress} className="h-2 w-full" />
                  <Button className="w-full">Continue Learning</Button>
                </>
              ) : (
                <Button className="w-full" onClick={() => handleEnroll(course.grade, course.board)}>
                  <Zap className="mr-2" />
                  Enroll Now
                </Button>
              )}
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}

  