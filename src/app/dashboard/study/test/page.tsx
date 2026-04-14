
'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHeader, TableHead, TableRow } from '@/components/ui/table';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { ClipboardCheck, History, PlayCircle, Trophy } from 'lucide-react';
import appData from '@/lib/app-data.json';

type Test = {
  id: string;
  title: string;
  level: string;
  board: string;
  subject: string;
  type: string;
  duration: number;
};

export default function TestPage() {
  const { study: studyConfig, testHistory } = appData;
  const { boards, levels, testTypes } = studyConfig;

  const allTests = useMemo((): Test[] => {
    const tests: Test[] = [];
    boards.forEach(board => {
      levels.forEach(level => {
        level.subjects.forEach(subject => {
          testTypes.forEach(type => {
            tests.push({
              id: `${board.toLowerCase().replace(' ', '-')}-${level.id}-${subject.toLowerCase()}-${type.toLowerCase().replace(' ', '-')}`,
              title: `${subject} ${type}`,
              level: level.title,
              board,
              subject,
              type,
              duration: type === 'Unit Test' ? 20 : type === 'Assessment' ? 45 : 90,
            });
          });
        });
      });
    });
    return tests;
  }, [boards, levels, testTypes]);

  const [levelFilter, setLevelFilter] = useState<string | 'All'>('All');
  const [boardFilter, setBoardFilter] = useState<string | 'All'>('All');

  const filteredTests = useMemo(() => {
    return allTests.filter(test => 
      (levelFilter === 'All' || test.level === levelFilter) &&
      (boardFilter === 'All' || test.board === boardFilter)
    );
  }, [allTests, levelFilter, boardFilter]);

  const groupedByLevel = useMemo(() => {
    return filteredTests.reduce((acc, test) => {
      (acc[test.level] = acc[test.level] || []).push(test);
      return acc;
    }, {} as Record<string, Test[]>);
  }, [filteredTests]);

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2 border-primary/10 shadow-sm">
          <CardHeader>
            <CardTitle className="font-headline text-2xl flex items-center gap-2">
              <ClipboardCheck className="text-primary" />
              Tests & Quizzes
            </CardTitle>
            <CardDescription>Assess your skills across different batch levels and boards.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-4 mb-8">
              <Select onValueChange={setLevelFilter} defaultValue="All">
                <SelectTrigger className="w-full sm:w-[200px] bg-card">
                  <SelectValue placeholder="Filter by Level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All Levels</SelectItem>
                  {levels.map(l => <SelectItem key={level.id} value={l.title}>{l.title}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select onValueChange={setBoardFilter} defaultValue="All">
                <SelectTrigger className="w-full sm:w-[200px] bg-card">
                  <SelectValue placeholder="Filter by Board" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All Boards</SelectItem>
                  {boards.map(b => <SelectItem key={b} value={b}>{b}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            
            <Accordion type="single" collapsible className="w-full space-y-4" defaultValue={levels[0].title}>
              {Object.entries(groupedByLevel).map(([level, tests]) => (
                <AccordionItem value={level} key={level} className="border rounded-xl px-4 bg-muted/30">
                  <AccordionTrigger className="hover:no-underline py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                        <Trophy className="w-4 h-4 text-primary" />
                      </div>
                      <span className="font-bold text-lg">{level} Level</span>
                      <Badge variant="outline" className="ml-2">{tests.length} available</Badge>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="pb-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      {tests.map(test => (
                        <div key={test.id} className="p-4 rounded-lg bg-card border border-primary/5 flex flex-col justify-between hover:border-primary/20 transition-all">
                          <div>
                            <div className="flex justify-between items-start mb-2">
                              <h4 className="font-bold text-sm">{test.title}</h4>
                              <Badge variant="secondary" className="text-[9px] uppercase">{test.duration} min</Badge>
                            </div>
                            <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-tighter">{test.board} • {test.subject}</p>
                          </div>
                          <Button size="sm" className="mt-4 w-full h-8 text-xs font-bold bg-primary/10 text-primary hover:bg-primary hover:text-white transition-all">
                            <PlayCircle className="mr-2 h-3 w-3" />
                            Start Quiz
                          </Button>
                        </div>
                      ))}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </CardContent>
        </Card>

        <Card className="h-fit border-primary/10 shadow-sm">
          <CardHeader>
            <CardTitle className="font-headline text-xl flex items-center gap-2">
              <History className="text-primary w-5 h-5" />
              Recent Scores
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="border-t">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead className="text-[10px] uppercase font-bold">Test</TableHead>
                    <TableHead className="text-[10px] uppercase font-bold text-right">Score</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {testHistory.map(attempt => (
                    <TableRow key={attempt.id} className="hover:bg-muted/30">
                      <TableCell className="py-3">
                        <p className="text-xs font-bold leading-none">{attempt.testTitle}</p>
                        <p className="text-[9px] text-muted-foreground mt-1 uppercase">{attempt.level} • {attempt.date}</p>
                      </TableCell>
                      <TableCell className="text-right py-3">
                        <Badge variant={attempt.score > 80 ? 'default' : 'secondary'} className="font-mono text-xs">
                          {attempt.score}%
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
          <CardFooter className="p-4 border-t">
            <Button variant="ghost" className="w-full text-xs font-bold text-muted-foreground">View Full Analytics</Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
