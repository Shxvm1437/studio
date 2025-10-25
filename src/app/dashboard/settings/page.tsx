
'use client';

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { Save } from "lucide-react";

export default function SettingsPage() {
    const { toast } = useToast();

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        toast({
            title: "Settings Saved",
            description: "Your profile and preferences have been updated.",
        });
    }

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
                        <div className="grid sm:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="firstName">First Name</Label>
                                <Input id="firstName" defaultValue="Jane" />
                            </div>
                             <div className="space-y-2">
                                <Label htmlFor="lastName">Last Name</Label>
                                <Input id="lastName" defaultValue="Doe" />
                            </div>
                        </div>
                         <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <Input id="email" type="email" defaultValue="jane.doe@example.com" />
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="font-headline">Notifications</CardTitle>
                        <CardDescription>Choose what you want to be notified about.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center justify-between">
                            <Label htmlFor="progress-updates" className="flex flex-col gap-1">
                                <span>Progress Updates</span>
                                <span className="font-normal text-muted-foreground text-xs">Receive updates on your learning progress.</span>
                            </Label>
                            <Switch id="progress-updates" defaultChecked />
                        </div>
                         <div className="flex items-center justify-between">
                            <Label htmlFor="new-features" className="flex flex-col gap-1">
                                <span>New Features</span>
                                <span className="font-normal text-muted-foreground text-xs">Get notified about new features and platform updates.</span>
                            </Label>
                            <Switch id="new-features" />
                        </div>
                    </CardContent>
                </Card>

                <div className="flex justify-end">
                    <Button type="submit">
                        <Save className="mr-2" />
                        Save Changes
                    </Button>
                </div>
            </div>
        </form>
    </div>
  );
}
