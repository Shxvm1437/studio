
'use client';

import { useUser, useFirestore, useDoc, useCollection, useMemoFirebase } from '@/firebase';
import { collection, doc } from 'firebase/firestore';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Activity, BookOpen, Edit, Hand, Mail, User as UserIcon, CircleDashed } from 'lucide-react';
import Link from 'next/link';
import appData from '@/lib/app-data.json';
import { useLanguage } from "@/components/language-provider";
import { translateDashboardContent } from '@/ai/flows/translate-dashboard';
import { useState, useEffect, useTransition } from "react";

const defaultContent = {
    title: "Profile",
    description: "Manage your personal information and view your learning stats.",
    editProfile: "Edit Profile",
    myStats: "My Stats",
    lessonsCompleted: "Lessons Completed",
    practiceSessions: "Practice Sessions",
    lastStudied: "Last Studied",
    welcome: "Welcome!",
    email: "Email"
};

export default function ProfilePage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const { language } = useLanguage();
  const [translatedContent, setTranslatedContent] = useState(defaultContent);
  const [isTranslating, startTranslation] = useTransition();

  useEffect(() => {
    if (language === 'English') {
        setTranslatedContent(defaultContent);
        return;
    }

    startTranslation(async () => {
        try {
            const result = await translateDashboardContent({
                contentToTranslate: defaultContent,
                targetLanguage: language
            });
            setTranslatedContent(result as typeof defaultContent);
        } catch (error) {
            console.error("Translation failed:", error);
        }
    });
  }, [language]);

  const userDocRef = useMemoFirebase(() => {
    if (!user) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user]);

  const { data: userData, isLoading: isProfileLoading } = useDoc(userDocRef);

  const userProgressRef = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return collection(firestore, `users/${user.uid}/userProgress`);
  }, [user, firestore]);

  const { data: userProgress, isLoading: isProgressLoading } = useCollection(userProgressRef);
  
  const getInitials = (name: string | null | undefined) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  }

  const isLoading = isUserLoading || isProfileLoading || isProgressLoading;

  const allLessons = appData.lessonsData.flatMap(category => category.lessons);
  const lessonsCompleted = userProgress?.filter(item => item.completed).length || 0;
  const practiceSessions = userProgress?.length || 0;
  
  const lastProgressItem = userProgress?.sort((a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime())[0];
  const lastStudiedLesson = lastProgressItem ? allLessons.find(l => l.id === lastProgressItem.lessonId) : null;

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 relative">
      {isTranslating && (
        <div className="absolute top-0 right-0 p-4">
          <CircleDashed className="animate-spin text-primary" />
        </div>
      )}
      <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
        <div className="flex-shrink-0 flex flex-col items-center gap-4">
          {isLoading ? (
            <Skeleton className="w-32 h-32 rounded-full" />
          ) : (
            <Avatar className="w-32 h-32 border-4 border-primary">
              <AvatarImage src={user?.photoURL || `https://picsum.photos/seed/${user?.uid}/128/128`} data-ai-hint="user avatar" />
              <AvatarFallback className="text-4xl">
                {getInitials(userData?.displayName)}
              </AvatarFallback>
            </Avatar>
          )}
          <Button asChild disabled={isTranslating}>
            <Link href="/dashboard/settings">
              <Edit className="mr-2" /> {translatedContent.editProfile}
            </Link>
          </Button>
        </div>
        <div className="flex-1 w-full">
          <Card>
            <CardHeader>
              {isLoading ? (
                <div className="space-y-2">
                  <Skeleton className="h-8 w-48" />
                  <Skeleton className="h-5 w-64" />
                </div>
              ) : (
                <>
                  <CardTitle className="text-3xl font-headline flex items-center gap-3">
                    <UserIcon /> {userData?.displayName || translatedContent.welcome}
                  </CardTitle>
                  <CardDescription className="flex items-center gap-2 pt-1 text-base">
                    <Mail className="w-4 h-4" /> {userData?.email}
                  </CardDescription>
                </>
              )}
            </CardHeader>
            <CardContent>
              <div className="mt-4 space-y-2">
                <h3 className="text-lg font-semibold font-headline">{translatedContent.myStats}</h3>
                <div className="grid gap-4 md:grid-cols-3">
                  <Card className="bg-muted/50">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">{translatedContent.lessonsCompleted}</CardTitle>
                      <BookOpen className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      {isLoading ? <Skeleton className="h-7 w-12" /> : <div className="text-2xl font-bold">{lessonsCompleted}</div>}
                    </CardContent>
                  </Card>
                  
                  <Card className="bg-muted/50">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">{translatedContent.practiceSessions}</CardTitle>
                      <Activity className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      {isLoading ? <Skeleton className="h-7 w-12" /> : <div className="text-2xl font-bold">{practiceSessions}</div>}
                    </CardContent>
                  </Card>

                  <Card className="bg-muted/50">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">{translatedContent.lastStudied}</CardTitle>
                      <Hand className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                       {isLoading ? <Skeleton className="h-7 w-24" /> : <div className="text-2xl font-bold truncate">"{lastStudiedLesson?.title || 'N/A'}"</div>}
                    </CardContent>
                  </Card>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
