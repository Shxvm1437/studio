
'use client';

import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { Save, CircleDashed } from "lucide-react";
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { updateProfile } from 'firebase/auth';
import { Skeleton } from '@/components/ui/skeleton';

export default function SettingsPage() {
    const { toast } = useToast();
    const { user, isUserLoading } = useUser();
    const firestore = useFirestore();

    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [email, setEmail] = useState("");
    const [progressUpdates, setProgressUpdates] = useState(true);
    const [newFeatures, setNewFeatures] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    const userDocRef = useMemoFirebase(() => {
        if (!user) return null;
        return doc(firestore, 'users', user.uid);
    }, [firestore, user]);

    const { data: userData, isLoading: isProfileLoading } = useDoc(userDocRef);

    useEffect(() => {
        if (userData) {
            const [first, ...last] = (userData.displayName || '').split(' ');
            setFirstName(first);
            setLastName(last.join(' '));
            setEmail(userData.email || '');
        }
    }, [userData]);

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!user || !userDocRef) {
            toast({ variant: 'destructive', title: 'Error', description: 'You must be logged in to save settings.' });
            return;
        }

        setIsSaving(true);
        const displayName = `${firstName} ${lastName}`.trim();

        try {
            // Update Firestore document
            await updateDoc(userDocRef, {
                displayName,
                email,
                // In a real app, you'd save notification preferences here too
            });
            
            // Update Firebase Auth profile
            if (user) {
              await updateProfile(user, { displayName });
            }

            toast({
                title: "Settings Saved",
                description: "Your profile and preferences have been updated.",
            });
        } catch (error: any) {
            toast({
                variant: 'destructive',
                title: "Save Failed",
                description: error.message || "An unknown error occurred.",
            });
        } finally {
            setIsSaving(false);
        }
    }

    const isLoading = isUserLoading || isProfileLoading;

  return (
    <div className="max-w-3xl mx-auto">
        <div className="space-y-1.5 mb-6">
            <h1 className="text-2xl font-bold font-headline">Settings</h1>
            <p className="text-muted-foreground">Manage your account and application preferences.</p>
        </div>
        <form onSubmit={handleSubmit}>
            <div className="space-y-8">
                <Card>
                    <CardHeader>
                        <CardTitle className="font-headline">Profile</CardTitle>
                        <CardDescription>Update your personal information.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {isLoading ? (
                            <div className="space-y-4">
                                <div className="grid sm:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Skeleton className="h-4 w-1/4" />
                                        <Skeleton className="h-10 w-full" />
                                    </div>
                                    <div className="space-y-2">
                                        <Skeleton className="h-4 w-1/4" />
                                        <Skeleton className="h-10 w-full" />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Skeleton className="h-4 w-1/4" />
                                    <Skeleton className="h-10 w-full" />
                                </div>
                            </div>
                        ) : (
                            <>
                                <div className="grid sm:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="firstName">First Name</Label>
                                        <Input id="firstName" value={firstName} onChange={(e) => setFirstName(e.target.value)} disabled={isSaving}/>
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="lastName">Last Name</Label>
                                        <Input id="lastName" value={lastName} onChange={(e) => setLastName(e.target.value)} disabled={isSaving}/>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="email">Email</Label>
                                    <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} disabled={isSaving}/>
                                </div>
                            </>
                        )}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="font-headline">Notifications</CardTitle>
                        <CardDescription>Choose what you want to be notified about.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center justify-between">
                            <Label htmlFor="progress-updates" className="flex flex-col gap-1 cursor-pointer">
                                <span>Progress Updates</span>
                                <span className="font-normal text-muted-foreground text-xs">Receive updates on your learning progress.</span>
                            </Label>
                            <Switch id="progress-updates" checked={progressUpdates} onCheckedChange={setProgressUpdates} disabled={isSaving} />
                        </div>
                         <div className="flex items-center justify-between">
                            <Label htmlFor="new-features" className="flex flex-col gap-1 cursor-pointer">
                                <span>New Features</span>
                                <span className="font-normal text-muted-foreground text-xs">Get notified about new features and platform updates.</span>
                            </Label>
                            <Switch id="new-features" checked={newFeatures} onCheckedChange={setNewFeatures} disabled={isSaving}/>
                        </div>
                    </CardContent>
                </Card>

                <div className="flex justify-end">
                    <Button type="submit" disabled={isSaving || isLoading}>
                        {isSaving ? <CircleDashed className="mr-2 animate-spin" /> : <Save className="mr-2" />}
                        {isSaving ? 'Saving...' : 'Save Changes'}
                    </Button>
                </div>
            </div>
        </form>
    </div>
  );
}
