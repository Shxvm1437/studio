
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

type Subject = 'English' | 'Maths' | 'Science' | 'Social Studies' | 'Life Skills' | 'Communication';
type Board = 'State Board' | 'RCL' | 'NIOS';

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

const boards: Board[] = ['State Board', 'RCL', 'NIOS'];
const subjectsByGrade: Record<number, Subject[]> = {
  1: ['English', 'Maths', 'Life Skills', 'Communication'],
  2: ['English', 'Maths', 'Life Skills', 'Communication'],
  3: ['English', 'Maths', 'Science', 'Life Skills', 'Communication'],
  4: ['English', 'Maths', 'Science', 'Life Skills', 'Communication'],
  5: ['English', 'Maths', 'Science', 'Social Studies', 'Life Skills', 'Communication'],
  6: ['English', 'Maths', 'Science', 'Social Studies', 'Life Skills', 'Communication'],
  7: ['English', 'Maths', 'Science', 'Social Studies', 'Life Skills', 'Communication'],
  8: ['English', 'Maths', 'Science', 'Social Studies', 'Life Skills', 'Communication'],
  9: ['English', 'Maths', 'Science', 'Social Studies', 'Life Skills', 'Communication'],
  10: ['English', 'Maths', 'Science', 'Social Studies', 'LifeSkills', 'Communication'],
};


export default function CoursePage() {
    const allCourses = useMemo(() => {
        const courses: Course[] = [];
        const enrolledCourses = [
            { grade: 3, board: 'State Board' },
            { grade: 5, board: 'NIOS' },
        ];
        const placeholderImage = PlaceHolderImages.find(img => img.id === 'learn-phrases');

        for (const board of boards) {
            for (let grade = 1; grade <= 10; grade++) {
                 const isEnrolled = enrolledCourses.some(c => c.grade === grade && c.board === board);
                courses.push({
                    id: `${board.toLowerCase().replace(' ', '-')}-grade-${grade}`,
                    grade,
                    board,
                    subjects: subjectsByGrade[grade] || [],
                    isEnrolled,
                    progress: isEnrolled ? Math.floor(Math.random() * 80) + 10 : 0,
                    imageUrl: placeholderImage?.imageUrl || 'https://picsum.photos/seed/course/600/400',
                    imageHint: placeholderImage?.imageHint || 'learning',
                });
            }
        }
        return courses;
    }, []);
    
  const [boardFilter, setBoardFilter] = useState<Board | 'All'>('All');

  const filteredCourses = useMemo(() => {
    return allCourses
      .filter(course => boardFilter === 'All' || course.board === boardFilter)
      .sort((a, b) => a.grade - b.grade);
  }, [allCourses, boardFilter]);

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
            <SelectItem value="State Board">State Board</SelectItem>
            <SelectItem value="RCL">RCL</SelectItem>
            <SelectItem value="NIOS">NIOS</SelectItem>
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
                <Button className="w-full">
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
