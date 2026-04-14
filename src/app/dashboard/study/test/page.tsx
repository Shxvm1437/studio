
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
import { cn } from '@/lib/utils';

type Test = {
  id: string;
  title: string;
  level: string;
  subject: string;
  type: string;
  duration: number;
};

export default function TestPage() {
  const { study: studyConfig, testHistory } = appData;
  const { levels, testTypes } = studyConfig;

  const allTests = useMemo((): Test[] => {
    const tests: Test[] = [];
    levels.forEach(level => {
      level.subjects.forEach(subject => {
        testTypes.forEach(type => {
          tests.push({
            id: `${level.id}-${subject.toLowerCase()}-${type.toLowerCase().replace(' ', '-')}`,
            title: `${subject} ${type}`,
            level: level.title,
            subject,
            type,
            duration: type === 'Unit Test' ? 20 : type === 'Assessment' ? 45 : 90,
          });
        });
      });
    });
    return tests;
  }, [levels, testTypes]);

  const [levelFilter, setLevelFilter] = useState<string | 'All'>('All');

  const filteredTests = useMemo(() => {
    return allTests.filter(test => 
      (levelFilter === 'All' || test.level === levelFilter)
    );
  }, [allTests, levelFilter]);

  const groupedByLevel = useMemo(() => {
    return filteredTests.reduce((acc, test) => {
      (acc[test.level] = acc[test.level] || []).push(test);
      return acc;
    }, {} as Record<string, Test[]>);
  }, [filteredTests]);

  return (
    <div className="space-y-6 pb-10">
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2 border-primary/10 shadow-sm overflow-hidden">
          <CardHeader className="bg-primary/5 border-b mb-6">
            <CardTitle className="font-headline text-2xl flex items-center gap-2 text-primary">
              <ClipboardCheck className="w-6 h-6" />
              Assessments & Quizzes
            </CardTitle>
            <CardDescription>Track and evaluate your skills across all certification batches.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-4 mb-8">
              <Select onValueChange={setLevelFilter} defaultValue="All">
                <SelectTrigger className="w-full sm:w-[240px] bg-card border-2">
                  <SelectValue placeholder="Filter by Batch" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All Certification Batches</SelectItem>
                  {levels.map(l => <SelectItem key={l.id} value={l.title}>{l.title}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            
            <Accordion type="single" collapsible className="w-full space-y-4" defaultValue={levels[0].title}>
              {Object.entries(groupedByLevel).map(([level, tests]) => (
                <AccordionItem value={level} key={level} className="border-2 rounded-2xl px-4 bg-muted/20">
                  <AccordionTrigger className="hover:no-underline py-5 group">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors">
                        <Trophy className="w-5 h-5 text-primary group-hover:text-white" />
                      </div>
                      <div className="text-left">
                        <span className="font-bold text-lg block leading-none">{level}</span>
                        <span className="text-[10px] text-muted-foreground uppercase font-black tracking-widest mt-1">Universal Certification</span>
                      </div>
                      <Badge variant="outline" className="ml-2 bg-white/50 border-primary/20 text-primary">{tests.length} Quizzes</Badge>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="pb-6">
                    <div className="grid gap-4 sm:grid-cols-2">
                      {tests.map(test => (
                        <Card key={test.id} className="p-5 bg-card border-2 border-primary/5 hover:border-primary/20 transition-all shadow-sm">
                          <div className="flex justify-between items-start mb-3">
                            <Badge variant="secondary" className="bg-primary/5 text-primary border-none text-[9px] uppercase tracking-tighter">
                              {test.subject}
                            </Badge>
                            <Badge variant="outline" className="text-[9px] uppercase font-bold border-muted-foreground/20">
                              {test.duration} MIN
                            </Badge>
                          </div>
                          <h4 className="font-bold text-base mb-1">{test.title}</h4>
                          <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest mb-4">Level Assessment</p>
                          <Button size="sm" className="w-full h-10 text-xs font-bold rounded-xl shadow-lg shadow-primary/5">
                            <PlayCircle className="mr-2 h-4 w-4" />
                            Start Examination
                          </Button>
                        </Card>
                      ))}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="h-fit border-2 shadow-sm">
            <CardHeader>
              <CardTitle className="font-headline text-xl flex items-center gap-2">
                <History className="text-primary w-5 h-5" />
                Score History
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="border-t">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/30">
                      <TableHead className="text-[10px] uppercase font-black tracking-widest py-4 px-4">Assessment</TableHead>
                      <TableHead className="text-[10px] uppercase font-black tracking-widest text-right py-4 px-4">Result</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {testHistory.map(attempt => (
                      <TableRow key={attempt.id} className="hover:bg-primary/5 transition-colors">
                        <TableCell className="py-4 px-4">
                          <p className="text-xs font-bold leading-none mb-1">{attempt.testTitle}</p>
                          <div className="flex items-center gap-2">
                            <span className="text-[9px] text-primary font-black uppercase tracking-tighter">{attempt.level}</span>
                            <span className="text-[9px] text-muted-foreground">|</span>
                            <span className="text-[9px] text-muted-foreground uppercase">{attempt.date}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-right py-4 px-4">
                          <Badge variant={attempt.score > 80 ? 'default' : 'secondary'} className={cn("font-mono text-xs", attempt.score > 80 ? "bg-green-600" : "")}>
                            {attempt.score}%
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
            <CardFooter className="p-4 border-t bg-muted/10">
              <Button variant="ghost" className="w-full text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors">View Analytics</Button>
            </CardFooter>
          </Card>

          <Card className="bg-primary/5 border-primary/10 border-2 border-dashed">
            <CardContent className="p-6 text-center space-y-3">
              <Trophy className="w-10 h-10 text-primary/40 mx-auto" />
              <h3 className="font-bold text-sm">Certification Path</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">Complete all assessments in a batch to unlock your universal SAMVEDNA certificate.</p>
              <Button size="sm" variant="outline" className="w-full rounded-xl border-primary/20 text-primary text-xs font-bold">Check Status</Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
