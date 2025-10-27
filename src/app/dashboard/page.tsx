import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Activity, BookOpen, Hand, Sparkles } from "lucide-react";
import Link from "next/link";
import { CardFooter } from "@/components/ui/card";

export default function DashboardPage() {
  return (
    <div className="flex flex-col gap-4">
      <div className="space-y-1.5 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <h1 className="text-2xl font-bold font-headline">Welcome Back!</h1>
        <p className="text-muted-foreground">Here's a quick overview of your journey with SAMVEDNA.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="animate-in fade-in slide-in-from-bottom-6 duration-500 bg-card" style={{ animationDelay: '100ms' }}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Lessons Completed</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12</div>
            <p className="text-xs text-muted-foreground">Keep up the great work!</p>
          </CardContent>
        </Card>
        <Card className="animate-in fade-in slide-in-from-bottom-6 duration-500 bg-card" style={{ animationDelay: '200ms' }}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Practice Minutes</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">453</div>
            <p className="text-xs text-muted-foreground">+20.1% from last month</p>
          </CardContent>
        </Card>
        <Card className="animate-in fade-in slide-in-from-bottom-6 duration-500 bg-card" style={{ animationDelay: '300ms' }}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Last Translation</CardTitle>
            <Hand className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">"Hello"</div>
            <p className="text-xs text-muted-foreground">Translated 2 hours ago</p>
          </CardContent>
        </Card>
        <Card className="animate-in fade-in slide-in-from-bottom-6 duration-500 bg-card" style={{ animationDelay: '400ms' }}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">AI Contributions</CardTitle>
            <Sparkles className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">5</div>
            <p className="text-xs text-muted-foreground">Improvements submitted</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="flex flex-col animate-in fade-in slide-in-from-bottom-8 duration-500 bg-card" style={{ animationDelay: '500ms' }}>
          <CardHeader>
            <CardTitle className="font-headline">Continue Learning</CardTitle>
            <CardDescription>Pick up where you left off in your last lesson.</CardDescription>
          </CardHeader>
          <CardContent className="flex-grow">
            <h3 className="font-semibold">Common Phrases: Part 2</h3>
            <p className="text-sm text-muted-foreground mt-1">Practice introducing yourself and asking questions.</p>
          </CardContent>
          <CardFooter>
            <Button asChild>
              <Link href="/dashboard/learn">Go to Lesson</Link>
            </Button>
          </CardFooter>
        </Card>
        <Card className="flex flex-col animate-in fade-in slide-in-from-bottom-8 duration-500 bg-card" style={{ animationDelay: '600ms' }}>
          <CardHeader>
            <CardTitle className="font-headline">Quick Translate</CardTitle>
            <CardDescription>Instantly translate a word or phrase.</CardDescription>
          </CardHeader>
          <CardContent className="flex-grow">
             <p className="text-sm text-muted-foreground">Use our powerful tools to convert text, speech, or gestures into sign language.</p>
          </CardContent>
          <CardFooter>
            <Button asChild>
              <Link href="/dashboard/translate">Start Translating</Link>
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
