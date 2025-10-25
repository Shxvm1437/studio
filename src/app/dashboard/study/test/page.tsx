
'use client';

import { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { FileQuestion, History, CheckCircle, XCircle } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

type Test = {
    id: string;
    title: string;
    grade: number;
    board: 'State Board' | 'RCL' | 'NIOS';
    subject: string;
    questions: number;
};

type TestAttempt = {
    title: string;
    date: string;
    score: number;
    status: 'Passed' | 'Failed';
};

const generateTests = (): Test[] => {
    const boards: ('State Board' | 'RCL' | 'NIOS')[] = ['State Board', 'RCL', 'NIOS'];
    const subjects = ['Maths', 'Science', 'English', 'Life Skills', 'Communication'];
    const tests: Test[] = [];
    let id = 0;
    for (let grade = 1; grade <= 10; grade++) {
        for (const board of boards) {
            for (const subject of subjects) {
                 tests.push({
                    id: `test-${++id}`,
                    title: `${subject} Assessment`,
                    grade: grade,
                    board: board,
                    subject: subject,
                    questions: Math.floor(Math.random() * 11) + 15, // 15-25 questions
                });
            }
        }
    }
    return tests;
};

const generateTestHistory = (allTests: Test[]): TestAttempt[] => {
    const history: TestAttempt[] = [];
    for(let i = 0; i < 5; i++) {
        const randomTest = allTests[Math.floor(Math.random() * allTests.length)];
        const score = Math.floor(Math.random() * 71) + 30; // 30-100 score
        const date = new Date();
        date.setDate(date.getDate() - Math.floor(Math.random() * 30));
        history.push({
            title: `${randomTest.subject} Assessment (Grade ${randomTest.grade})`,
            date: date.toISOString().split('T')[0],
            score: score,
            status: score >= 50 ? 'Passed' : 'Failed',
        });
    }
    return history;
};

export default function TestPage() {
    const [gradeFilter, setGradeFilter] = useState<string>('All');
    const [boardFilter, setBoardFilter] = useState<string>('All');

    const allTests = useMemo(() => generateTests(), []);
    const testHistory = useMemo(() => generateTestHistory(allTests), [allTests]);

    const filteredTests = useMemo(() => {
        return allTests.filter(test => {
            const gradeMatch = gradeFilter === 'All' || test.grade === parseInt(gradeFilter);
            const boardMatch = boardFilter === 'All' || test.board === boardFilter;
            return gradeMatch && boardMatch;
        });
    }, [allTests, gradeFilter, boardFilter]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold font-headline">Tests & Quizzes</h1>
        <p className="text-muted-foreground">Test your knowledge and track your progress.</p>
      </div>

      <Card>
        <CardHeader>
            <CardTitle className="font-headline flex items-center gap-2">
                <FileQuestion /> Available Tests
            </CardTitle>
            <div className="flex flex-col sm:flex-row gap-4 justify-between sm:items-center">
                <CardDescription>Choose a test to assess your skills. Use filters to narrow down the list.</CardDescription>
                <div className="flex gap-2">
                    <Select onValueChange={setGradeFilter} defaultValue="All">
                        <SelectTrigger className="w-full sm:w-[150px]">
                            <SelectValue placeholder="Filter by Grade" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="All">All Grades</SelectItem>
                            {[...Array(10)].map((_, i) => (
                                <SelectItem key={i+1} value={`${i+1}`}>Grade {i+1}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                     <Select onValueChange={setBoardFilter} defaultValue="All">
                        <SelectTrigger className="w-full sm:w-[150px]">
                            <SelectValue placeholder="Filter by Board" />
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
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredTests.slice(0, 6).map((test) => (
                <Card key={test.id}>
                    <CardHeader>
                        <CardTitle className="text-base font-semibold">{test.title}</CardTitle>
                        <CardDescription>
                            <Badge variant="secondary" className="mr-2">Grade {test.grade}</Badge>
                            <Badge variant="outline">{test.board}</Badge>
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-muted-foreground">{test.questions} questions</p>
                    </CardContent>
                    <CardFooter>
                        <Button className="w-full">Start Test</Button>
                    </CardFooter>
                </Card>
            ))}
             {filteredTests.length === 0 && (
                <div className="sm:col-span-2 lg:col-span-3 text-center text-muted-foreground py-10">
                    <p>No tests found matching your criteria.</p>
                </div>
            )}
        </CardContent>
      </Card>

      <Card>
          <CardHeader>
            <CardTitle className="font-headline flex items-center gap-2">
                <History /> Recent Attempts
            </CardTitle>
            <CardDescription>Review your past test scores.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Test Title</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Score</TableHead>
                        <TableHead className="text-right">Status</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {testHistory.map((attempt, index) => (
                        <TableRow key={index}>
                            <TableCell className="font-medium">{attempt.title}</TableCell>
                            <TableCell>{attempt.date}</TableCell>
                            <TableCell>
                               <div className='flex items-center gap-2'>
                                  <Progress value={attempt.score} className="w-24 h-2" />
                                  <span>{attempt.score}%</span>
                                </div>
                            </TableCell>
                            <TableCell className="text-right">
                                <Badge variant={attempt.status === 'Passed' ? 'default' : 'destructive'}>
                                    {attempt.status === 'Passed' ? <CheckCircle className="mr-1 h-3 w-3" /> : <XCircle className="mr-1 h-3 w-3" />}
                                    {attempt.status}
                                </Badge>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
          </CardContent>
      </Card>
    </div>
  );
}
