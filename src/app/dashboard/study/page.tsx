import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { BookOpen, Sparkles, User, Bot, Download } from "lucide-react";
import Link from "next/link";

const studySections = [
    {
        title: "Courses",
        description: "Explore structured learning paths and video lectures.",
        icon: BookOpen,
        href: "/dashboard/study/course"
    },
    {
        title: "Tests",
        description: "Assess your knowledge with practice tests and quizzes.",
        icon: Sparkles,
        href: "/dashboard/study/test"
    },
    {
        title: "My Downloads",
        description: "Access your saved notes and downloaded materials.",
        icon: Download,
        href: "/dashboard/study/my-download"
    },
    {
        title: "Materials",
        description: "Find study materials, e-books, and other resources.",
        icon: Bot,
        href: "/dashboard/study/material"
    }
]

export default function StudyPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold font-headline">Study Section</h1>
        <p className="text-muted-foreground">Your dedicated space for focused learning and resources.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {studySections.map((section) => (
            <Link href={section.href} key={section.title}>
                <Card className="hover:bg-accent transition-colors">
                    <CardHeader className="flex flex-row items-center gap-4">
                        <section.icon className="w-8 h-8 text-primary" />
                        <div>
                            <CardTitle className="font-headline">{section.title}</CardTitle>
                            <CardDescription>{section.description}</CardDescription>
                        </div>
                    </CardHeader>
                </Card>
            </Link>
        ))}
      </div>
    </div>
  );
}
