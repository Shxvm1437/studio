
'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import Image from 'next/image';
import { BookMarked, Plus } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

type Course = {
  id: string;
  title: string;
  grade: number;
  board: 'State Board' | 'RCL' | 'NIOS';
  subjects: string[];
  progress: number;
  enrolled: boolean;
  imageId: string;
};

const generateCourses = (): Course[] => {
  const boards: ('State Board' | 'RCL' | 'NIOS')[] = ['State Board', 'RCL', 'NIOS'];
  const subjects = ['Maths', 'Science', 'English', 'Social Studies', 'Life Skills', 'Communication'];
  const courses: Course[] = [];

  for (let grade = 1; grade <= 10; grade++) {
    for (const board of boards) {
      const isEnrolled = (board === 'RCL' && grade <= 5) || (board === 'State Board' && grade % 2 === 0);
      courses.push({
        id: `grade-${grade}-${board.toLowerCase().replace(' ', '-')}`,
        title: `Grade ${grade} - ${board}`,
        grade: grade,
        board: board,
        subjects: subjects,
        progress: isEnrolled ? Math.floor(Math.random() * 80) + 10 : 0,
        enrolled: isEnrolled,
        imageId: grade <= 4 ? 'learn-alphabet' : grade <= 8 ? 'learn-greetings' : 'learn-phrases',
      });
    }
  }
  return courses;
};


export default function CoursePage() {
  const [filter, setFilter] = useState('All');
  
  const allCourses = useMemo(() => generateCourses(), []);

  const filteredCourses = useMemo(() => {
    if (filter === 'All') return allCourses;
    return allCourses.filter(course => course.board === filter);
  }, [filter, allCourses]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
            <h1 className="text-2xl font-bold font-headline">Courses</h1>
            <p className="text-muted-foreground">Browse and enroll in available courses based on grade and board.</p>
        </div>
        <div className="flex items-center gap-2">
            <label className="text-sm font-medium">Filter by Board:</label>
            <Select onValueChange={setFilter} defaultValue="All">
                <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Select Board" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="All">All Boards</SelectItem>
                    <SelectItem value="State Board">State Board</SelectItem>
                    <SelectItem value="RCL">RCL</SelectItem>
                    <SelectItem value="NIOS">NIOS</SelectItem>
                </SelectContent>
            </Select>
        </div>
      </div>
      
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filteredCourses.map((course) => {
            const courseImage = PlaceHolderImages.find(img => img.id === course.imageId);
            return (
                <Card key={course.id} className="flex flex-col overflow-hidden hover:shadow-lg transition-shadow">
                    <CardHeader className='p-0'>
                        <div className="relative aspect-video">
                            {courseImage && <Image src={courseImage.imageUrl} alt={course.title} data-ai-hint={courseImage.imageHint} fill className="object-cover" />}
                            <div className='absolute inset-0 bg-gradient-to-t from-black/60 to-transparent' />
                            <CardTitle className="absolute bottom-4 left-4 text-primary-foreground font-headline text-xl">{course.title}</CardTitle>
                        </div>
                    </CardHeader>
                    <CardContent className="pt-4 flex-grow">
                        <p className="text-sm text-muted-foreground mb-2">Includes: {course.subjects.join(', ')}.</p>
                        <div className="flex flex-wrap gap-1">
                            <Badge variant="secondary">Grade {course.grade}</Badge>
                            <Badge variant="outline">{course.board}</Badge>
                        </div>
                    </CardContent>
                    <CardFooter className="flex flex-col items-start gap-3">
                        {course.enrolled && (
                            <div className="w-full">
                                <p className="text-xs text-muted-foreground mb-1">Progress</p>
                                <div className="flex items-center gap-2">
                                    <Progress value={course.progress} className="h-2" />
                                    <span className="text-xs font-semibold">{course.progress}%</span>
                                </div>
                            </div>
                        )}
                        <Button className="w-full" variant={course.enrolled ? 'secondary' : 'default'}>
                            {course.enrolled ? <BookMarked className="mr-2" /> : <Plus className="mr-2" />}
                            {course.enrolled ? 'Continue Course' : 'Enroll Now'}
                        </Button>
                    </CardFooter>
                </Card>
            )
        })}
      </div>
    </div>
  );
}
