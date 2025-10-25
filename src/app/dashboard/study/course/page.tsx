
'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import Image from 'next/image';
import { BookMarked, Check, Plus } from 'lucide-react';

const courses = [
  {
    title: 'ASL for Beginners',
    category: 'Beginner',
    description: 'Master the basics of American Sign Language, including the alphabet, numbers, and essential greetings.',
    progress: 45,
    enrolled: true,
    imageId: 'learn-alphabet',
  },
  {
    title: 'Conversational ASL',
    category: 'Intermediate',
    description: 'Learn to form sentences, ask questions, and engage in basic conversations.',
    progress: 0,
    enrolled: false,
    imageId: 'learn-greetings',
  },
  {
    title: 'Advanced ASL Grammar',
    category: 'Advanced',
    description: 'Dive deep into complex sentence structures, classifiers, and non-manual signals.',
    progress: 0,
    enrolled: false,
    imageId: 'learn-phrases',
  },
  {
    title: 'Storytelling in ASL',
    category: 'Advanced',
    description: 'Develop your expressive skills and learn the art of storytelling in sign language.',
    progress: 0,
    enrolled: false,
    imageId: 'learn-phrases',
  },
   {
    title: 'ASL in the Workplace',
    category: 'Intermediate',
    description: 'Learn professional signs and etiquette for effective communication at work.',
    progress: 15,
    enrolled: true,
    imageId: 'learn-greetings',
  },
    {
    title: 'Emergency and Medical Signs',
    category: 'Beginner',
    description: 'Acquire crucial vocabulary for medical emergencies and healthcare settings.',
    progress: 0,
    enrolled: false,
    imageId: 'learn-alphabet',
  },
];

export default function CoursePage() {
  const [filter, setFilter] = useState('All');
  
  const filteredCourses = courses.filter(course => {
    if (filter === 'All') return true;
    return course.category === filter;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
            <h1 className="text-2xl font-bold font-headline">Courses</h1>
            <p className="text-muted-foreground">Browse and enroll in available courses.</p>
        </div>
        <div className="flex items-center gap-2">
            <label className="text-sm font-medium">Filter by:</label>
            <Select onValueChange={setFilter} defaultValue="All">
                <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Select Category" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="All">All Levels</SelectItem>
                    <SelectItem value="Beginner">Beginner</SelectItem>
                    <SelectItem value="Intermediate">Intermediate</SelectItem>
                    <SelectItem value="Advanced">Advanced</SelectItem>
                </SelectContent>
            </Select>
        </div>
      </div>
      
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filteredCourses.map((course, index) => {
            const courseImage = PlaceHolderImages.find(img => img.id === course.imageId);
            return (
                <Card key={index} className="flex flex-col overflow-hidden hover:shadow-lg transition-shadow">
                    <CardHeader className='p-0'>
                        <div className="relative aspect-video">
                            {courseImage && <Image src={courseImage.imageUrl} alt={course.title} data-ai-hint={courseImage.imageHint} fill className="object-cover" />}
                            <div className='absolute inset-0 bg-gradient-to-t from-black/60 to-transparent' />
                            <CardTitle className="absolute bottom-4 left-4 text-primary-foreground font-headline text-xl">{course.title}</CardTitle>
                        </div>
                    </CardHeader>
                    <CardContent className="pt-4 flex-grow">
                        <p className="text-sm text-muted-foreground">{course.description}</p>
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
