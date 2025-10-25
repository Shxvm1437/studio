
'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHeader, TableHead, TableRow } from '@/components/ui/table';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

type Subject = 'English' | 'Maths' | 'Science' | 'Social Studies' | 'Life Skills' | 'Communication';
type Board = 'State Board' | 'RCL' | 'NIOS';
type TestType = 'Unit Test' | 'Mid-Term' | 'Final Exam';

type Test = {
  id: string;
  title: string;
  grade: number;
  board: Board;
  subject: Subject;
  type: TestType;
  duration: number; // in minutes
};

type TestAttempt = {
  id: string;
  testTitle: string;
  grade: number;
  subject: Subject;
  date: string;
  score: number; // percentage
};

const boards: Board[] = ['State Board', 'RCL', 'NIOS'];

export default function TestPage() {
    const allTests = useMemo(() => {
        const tests: Test[] = [];
        const subjects: Subject[] = ['English', 'Maths', 'Science', 'Social Studies', 'Life Skills', 'Communication'];
        const testTypes: TestType[] = ['Unit Test', 'Mid-Term', 'Final Exam'];

        for (const board of boards) {
            for (let grade = 1; grade <= 10; grade++) {
                for (const subject of subjects) {
                    if ((grade < 3 && subject === 'Science') || (grade < 5 && subject === 'Social Studies')) continue;
                    for (const type of testTypes) {
                        if (grade < 8 && type === 'Final Exam') continue;
                        tests.push({
                            id: `${board.toLowerCase().replace(' ', '-')}-grade-${grade}-${subject.toLowerCase()}-${type.toLowerCase().replace(' ', '-')}`,
                            title: `${subject} ${type}`,
                            grade,
                            board,
                            subject,
                            type,
                            duration: type === 'Unit Test' ? 30 : type === 'Mid-Term' ? 60 : 90,
                        });
                    }
                }
            }
        }
        return tests;
    }, []);

    const testHistory = useMemo((): TestAttempt[] => [
        { id: '1', testTitle: 'Maths Unit Test', grade: 5, subject: 'Maths', date: '2024-07-15', score: 85 },
        { id: '2', testTitle: 'Science Mid-Term', grade: 7, subject: 'Science', date: '2024-07-12', score: 72 },
        { id: '3', testTitle: 'English Unit Test', grade: 5, subject: 'English', date: '2024-07-10', score: 91 },
        { id: '4', testTitle: 'Social Studies Unit Test', grade: 8, subject: 'Social Studies', date: '2024-07-09', score: 68 },
    ], []);

  const [gradeFilter, setGradeFilter] = useState<number | 'All'>('All');
  const [boardFilter, setBoardFilter] = useState<Board | 'All'>('All');

  const filteredTests = useMemo(() => {
    return allTests.filter(test => 
      (gradeFilter === 'All' || test.grade === gradeFilter) &&
      (boardFilter === 'All' || test.board === boardFilter)
    );
  }, [allTests, gradeFilter, boardFilter]);

  const groupedByGrade = useMemo(() => {
    return filteredTests.reduce((acc, test) => {
      (acc[test.grade] = acc[test.grade] || []).push(test);
      return acc;
    }, {} as Record<number, Test[]>);
  }, [filteredTests]);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Tests & Quizzes</CardTitle>
          <CardDescription>Assess your knowledge with a wide range of tests for different grades and boards.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <Select onValueChange={(value) => setGradeFilter(value === 'All' ? 'All' : parseInt(value))} defaultValue="All">
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Filter by grade" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Grades</SelectItem>
                {[...Array(10)].map((_, i) => <SelectItem key={i+1} value={(i+1).toString()}>Grade {i+1}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select onValueChange={(value) => setBoardFilter(value as Board | 'All')} defaultValue="All">
              <SelectTrigger className="w-full sm:w-[180px]">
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
          
          <h3 className="text-lg font-semibold font-headline mb-4">Available Tests</h3>
          <div className="border rounded-lg p-2">
            <Accordion type="single" collapsible className="w-full">
              {Object.keys(groupedByGrade).length > 0 ? Object.entries(groupedByGrade).map(([grade, tests]) => (
                <AccordionItem value={`grade-${grade}`} key={grade}>
                  <AccordionTrigger className="text-md font-semibold">Grade {grade}</AccordionTrigger>
                  <AccordionContent>
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {tests.map(test => (
                        <Card key={test.id} className="bg-background">
                          <CardHeader>
                            <CardTitle className="text-base font-semibold">{test.title}</CardTitle>
                            <CardDescription className="text-xs">{test.board}</CardDescription>
                          </CardHeader>
                          <CardContent>
                            <Badge variant="outline">{test.duration} mins</Badge>
                          </CardContent>
                          <CardFooter>
                            <Button size="sm" className="w-full">Start Test</Button>
                          </CardFooter>
                        </Card>
                      ))}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              )) : (
                <div className="text-center text-muted-foreground p-8">
                  <p>No tests found for the selected filters.</p>
                </div>
              )}
            </Accordion>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Recent Attempts</CardTitle>
          <CardDescription>Review your recent test performance.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Test</TableHead>
                  <TableHead>Grade</TableHead>
                  <TableHead>Subject</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Score</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {testHistory.length > 0 ? testHistory.map(attempt => (
                  <TableRow key={attempt.id}>
                    <TableCell className="font-medium">{attempt.testTitle}</TableCell>
                    <TableCell>{attempt.grade}</TableCell>
                    <TableCell><Badge variant="secondary">{attempt.subject}</Badge></TableCell>
                    <TableCell>{attempt.date}</TableCell>
                    <TableCell className="text-right font-semibold">{attempt.score}%</TableCell>
                  </TableRow>
                )) : (
                  <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center">
                      No test attempts yet.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
