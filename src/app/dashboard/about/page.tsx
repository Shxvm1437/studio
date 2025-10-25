import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Twitter, Facebook, Instagram, Linkedin } from "lucide-react";
import Link from "next/link";

const features = [
    {
      title: "Real-time Translation",
      description: "Convert sign language gestures into text and speech instantly using your device's camera.",
    },
    {
      title: "Text & Speech to Sign",
      description: "Translate written text and spoken words into clear 3D sign language animations.",
    },
    {
      title: "Interactive Learning Modules",
      description: "Master sign language at your own pace with our structured lessons, quizzes, and progress tracking.",
    },
    {
      title: "AI-Powered Accuracy",
      description: "Our AI understands context to provide nuanced and accurate translations, which you can help improve.",
    },
    {
        title: "Customizable Avatars",
        description: "Personalize your 3D avatar to create a more engaging and relatable learning experience.",
    },
    {
        title: "SAMVEDNA Assist",
        description: "An intelligent AI chatbot to help learners, teachers, and parents on their educational journey.",
    }
];

const socialLinks = [
    { name: "Twitter", icon: Twitter, href: "#" },
    { name: "Facebook", icon: Facebook, href: "#" },
    { name: "Instagram", icon: Instagram, href: "#" },
    { name: "LinkedIn", icon: Linkedin, href: "#" },
]

export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold font-headline tracking-tight">About SAMVEDNA</h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          SAMVEDNA is an inclusive educational platform dedicated to empowering Deaf and Mute
          students. Our mission is to bridge communication gaps and foster equal opportunities in
          education.
        </p>
      </div>

      <div className="flex justify-center my-8">
        <Logo className="h-24 w-24" />
      </div>
      
      <Separator className="my-8"/>

      <div className="grid md:grid-cols-2 gap-12 text-left">
          <div className="space-y-4">
              <h2 className="text-3xl font-bold font-headline text-primary">Our Mission</h2>
              <p className="text-muted-foreground leading-relaxed">
                  We provide accessible learning tools, including sign language translation, specially
                  designed courses, and personalized educational resources for Deaf and Mute
                  students. We believe that everyone deserves the opportunity to learn and grow,
                  regardless of their ability to hear or speak.
              </p>
          </div>
          <div className="space-y-4">
               <h2 className="text-3xl font-bold font-headline text-primary">What We Offer</h2>
               <p className="text-muted-foreground leading-relaxed">
                SAMVEDNA offers a comprehensive suite of tools designed to make learning and communication accessible for everyone. Our platform includes:
               </p>
          </div>
      </div>

       <div className="mt-8">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, index) => (
            <Card key={index}>
              <CardHeader>
                <CardTitle className="text-xl font-headline">{feature.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <Separator className="my-12" />

      <div className="text-center space-y-4">
        <h2 className="text-3xl font-bold font-headline text-primary">Follow Us</h2>
        <p className="text-muted-foreground">
          Stay connected and join our community on social media.
        </p>
        <div className="flex justify-center gap-4 mt-4">
          {socialLinks.map((social) => (
            <Button key={social.name} variant="outline" size="icon" asChild>
              <Link href={social.href} target="_blank" aria-label={social.name}>
                <social.icon className="h-5 w-5" />
              </Link>
            </Button>
          ))}
        </div>
      </div>

    </div>
  );
}
