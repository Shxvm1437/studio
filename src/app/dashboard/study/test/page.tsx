
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { FileQuestion, History, CheckCircle, XCircle } from 'lucide-react';
import { Progress } from '@/components/ui/progress';


const availableTests = [
    { title: 'Beginner Vocabulary Quiz', topic: 'The Basics', questions: 20 },
    { title: 'Numbers & Colors Test', topic: 'The Basics', questions: 15 },
    { title: 'Conversational Phrases Assessment', topic: 'Conversation', questions: 25 },
    { title: 'Advanced Grammar Challenge', topic: 'Advanced', questions: 30 },
]

const testHistory = [
    { title: 'Beginner Vocabulary Quiz', date: '2023-10-25', score: 85, status: 'Passed' },
    { title: 'Numbers & Colors Test', date: '2023-10-22', score: 93, status: 'Passed' },
    { title: 'Conversational Phrases Assessment', date: '2023-10-20', score: 68, status: 'Failed' },
]

export default function TestPage() {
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
            <CardDescription>Choose a test to assess your skills.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
            {availableTests.map((test, index) => (
                <Card key={index}>
                    <CardHeader>
                        <CardTitle className="text-base font-semibold">{test.title}</CardTitle>
                        <CardDescription>{test.topic}</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-muted-foreground">{test.questions} questions</p>
                    </CardContent>
                    <CardFooter>
                        <Button className="w-full">Start Test</Button>
                    </CardFooter>
                </Card>
            ))}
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
