'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Activity, BookOpen, Hand, Sparkles } from "lucide-react";
import Link from "next/link";
import { CardFooter } from "@/components/ui/card";
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection } from "firebase/firestore";
import appData from '@/lib/app-data.json';
import { useLanguage } from "@/components/language-provider";
import { translateText } from "@/ai/flows/translate-text";
import { useState, useEffect, useTransition } from "react";

type TranslatedContent = {
    welcome: string;
    description: string;
    lessonsCompleted: string;
    lessonsCompletedDesc: string;
    practiceSessions: string;
    practiceSessionsDesc: string;
    lastStudied: string;
    lastStudiedDesc: string;
    aiContributions: string;
    aiContributionsDesc: string;
    continueLearning: string;
    continueLearningDesc: string;
    goToLesson: string;
    quickTranslate: string;
    quickTranslateDesc: string;
    startTranslating: string;
};

const defaultContent: TranslatedContent = {
    welcome: "Welcome Back",
    description: "Here's a quick overview of your journey with SAMVEDNA.",
    lessonsCompleted: "Lessons Completed",
    lessonsCompletedDesc: "Keep up the great work!",
    practiceSessions: "Practice Sessions",
    practiceSessionsDesc: "Practice makes perfect.",
    lastStudied: "Last Studied",
    lastStudiedDesc: "Studied recently",
    aiContributions: "AI Contributions",
    aiContributionsDesc: "Improvements submitted",
    continueLearning: "Continue Learning",
    continueLearningDesc: "Pick up where you left off or start the next lesson.",
    goToLesson: "Go to Lesson",
    quickTranslate: "Quick Translate",
    quickTranslateDesc: "Instantly translate a word or phrase.",
    startTranslating: "Start Translating"
};


export default function DashboardPage() {
    const { user, isUserLoading } = useUser();
    const firestore = useFirestore();
    const { language } = useLanguage();
    const [translatedContent, setTranslatedContent] = useState<TranslatedContent>(defaultContent);
    const [isTranslating, startTranslation] = useTransition();

    useEffect(() => {
        if (language === 'English') {
            setTranslatedContent(defaultContent);
            return;
        }

        startTranslation(async () => {
            const keysToTranslate = Object.keys(defaultContent) as (keyof TranslatedContent)[];
            const translationPromises = keysToTranslate.map(key => 
                translateText({ text: defaultContent[key], targetLanguage: language })
            );

            const results = await Promise.all(translationPromises);
            
            const newContent = results.reduce((acc, result, index) => {
                const key = keysToTranslate[index];
                acc[key] = result.translatedText;
                return acc;
            }, {} as TranslatedContent);
            
            setTranslatedContent(newContent);
        });
    }, [language]);


    const userProgressRef = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return collection(firestore, `users/${user.uid}/userProgress`);
    }, [user, firestore]);
    
    const { data: userProgress, isLoading: isProgressLoading } = useCollection(userProgressRef);

    const isLoading = isUserLoading || isProgressLoading;

    // Default values
    const defaultStats = {
        lessonsCompleted: 12,
        practiceSessions: 25,
        lastStudied: "The Basics",
        aiContributions: 5
    };
    
    const allLessons = appData.lessonsData.flatMap(category => category.lessons);
    const defaultNextLesson = allLessons[0];

    // Dynamic values
    const lessonsCompleted = userProgress?.filter(item => item.completed).length || 0;
    const practiceSessions = userProgress?.length || 0;
    
    const lastProgressItem = userProgress?.sort((a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime())[0];
    const lastStudiedLesson = lastProgressItem ? allLessons.find(l => l.id === lastProgressItem.lessonId) : null;

    const completedLessonIds = new Set(userProgress?.filter(p => p.completed).map(p => p.lessonId));
    const nextLesson = allLessons.find(l => !completedLessonIds.has(l.id)) || defaultNextLesson;


    return (
        <div className="flex flex-col gap-4">
            <div className="space-y-1.5 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <h1 className="text-2xl font-bold font-headline">{translatedContent.welcome}, {user?.displayName?.split(' ')[0] || 'User'}!</h1>
                <p className="text-muted-foreground">{translatedContent.description}</p>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card className="animate-in fade-in slide-in-from-bottom-6 duration-500 bg-card" style={{ animationDelay: '100ms' }}>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">{translatedContent.lessonsCompleted}</CardTitle>
                        <BookOpen className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        {isLoading ? <div className="text-2xl font-bold">{defaultStats.lessonsCompleted}</div> : <div className="text-2xl font-bold">{lessonsCompleted}</div>}
                        <p className="text-xs text-muted-foreground">{translatedContent.lessonsCompletedDesc}</p>
                    </CardContent>
                </Card>
                <Card className="animate-in fade-in slide-in-from-bottom-6 duration-500 bg-card" style={{ animationDelay: '200ms' }}>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">{translatedContent.practiceSessions}</CardTitle>
                        <Activity className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        {isLoading ? <div className="text-2xl font-bold">{defaultStats.practiceSessions}</div> : <div className="text-2xl font-bold">{practiceSessions}</div>}
                        <p className="text-xs text-muted-foreground">{translatedContent.practiceSessionsDesc}</p>
                    </CardContent>
                </Card>
                <Card className="animate-in fade-in slide-in-from-bottom-6 duration-500 bg-card" style={{ animationDelay: '300ms' }}>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">{translatedContent.lastStudied}</CardTitle>
                        <Hand className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        {isLoading ? <div className="text-2xl font-bold truncate">"{defaultStats.lastStudied}"</div> : <div className="text-2xl font-bold truncate">"{lastStudiedLesson?.title || 'N/A'}"</div>}
                        <p className="text-xs text-muted-foreground">{translatedContent.lastStudiedDesc}</p>
                    </CardContent>
                </Card>
                <Card className="animate-in fade-in slide-in-from-bottom-6 duration-500 bg-card" style={{ animationDelay: '400ms' }}>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">{translatedContent.aiContributions}</CardTitle>
                        <Sparkles className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{defaultStats.aiContributions}</div>
                        <p className="text-xs text-muted-foreground">{translatedContent.aiContributionsDesc}</p>
                    </CardContent>
                </Card>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
                <Card className="flex flex-col animate-in fade-in slide-in-from-bottom-8 duration-500 bg-card" style={{ animationDelay: '500ms' }}>
                    <CardHeader>
                        <CardTitle className="font-headline">{translatedContent.continueLearning}</CardTitle>
                        <CardDescription>{translatedContent.continueLearningDesc}</CardDescription>
                    </CardHeader>
                    <CardContent className="flex-grow">
                        {isLoading ? (
                             <>
                                <h3 className="font-semibold">{defaultNextLesson.title}</h3>
                                <p className="text-sm text-muted-foreground mt-1">{defaultNextLesson.description}</p>
                            </>
                        ) : (
                            <>
                                <h3 className="font-semibold">{nextLesson.title}</h3>
                                <p className="text-sm text-muted-foreground mt-1">{nextLesson.description}</p>
                            </>
                        )}
                    </CardContent>
                    <CardFooter>
                        <Button asChild>
                            <Link href="/dashboard/learn">{translatedContent.goToLesson}</Link>
                        </Button>
                    </CardFooter>
                </Card>
                <Card className="flex flex-col animate-in fade-in slide-in-from-bottom-8 duration-500 bg-card" style={{ animationDelay: '600ms' }}>
                    <CardHeader>
                        <CardTitle className="font-headline">{translatedContent.quickTranslate}</CardTitle>
                        <CardDescription>{translatedContent.quickTranslateDesc}</CardDescription>
                    </CardHeader>
                    <CardContent className="flex-grow">
                        <p className="text-sm text-muted-foreground">Use our powerful tools to convert text, speech, or gestures into sign language.</p>
                    </CardContent>
                    <CardFooter>
                        <Button asChild>
                            <Link href="/dashboard/translate">{translatedContent.startTranslating}</Link>
                        </Button>
                    </CardFooter>
                </Card>
            </div>
        </div>
    );
}
