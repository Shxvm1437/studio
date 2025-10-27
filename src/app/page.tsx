
import { Button } from "@/components/ui/button";
import Image from "next/image";
import Link from "next/link";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Hand, Type, BookOpen, Sparkles } from "lucide-react";
import { Logo } from "@/components/logo";
import { HomeTranslateSection } from "@/components/home-translate-section";

const heroImage = PlaceHolderImages.find(img => img.id === 'hero');

const features = [
  {
    icon: <Hand className="w-8 h-8 text-primary" />,
    title: "Real-time Translation",
    description: "Convert sign language gestures into text and speech instantly.",
  },
  {
    icon: <Type className="w-8 h-8 text-primary" />,
    title: "Text & Speech to Sign",
    description: "Translate written text and spoken words into sign language animations.",
  },
  {
    icon: <BookOpen className="w-8 h-8 text-primary" />,
    title: "Interactive Learning",
    description: "Master sign language with guided lessons and progress tracking.",
  },
  {
    icon: <Sparkles className="w-8 h-8 text-primary" />,
    title: "AI-Powered Accuracy",
    description: "Our AI understands context to provide nuanced and accurate translations.",
  },
];

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <header className="px-4 lg:px-6 h-14 flex items-center animate-in fade-in slide-in-from-top-4 duration-500">
        <Link href="#" className="flex items-center justify-center" prefetch={false}>
          <Logo className="h-6 w-6" />
          <span className="sr-only">SAMVEDNA</span>
        </Link>
        <nav className="ml-auto flex gap-4 sm:gap-6">
          <Link href="/login" className="text-sm font-medium hover:underline underline-offset-4" prefetch={false}>
            Login
          </Link>
          <Button asChild>
            <Link href="/login">Get Started</Link>
          </Button>
        </nav>
      </header>

      <main className="flex-1">
        <section className="w-full py-12 md:py-24 lg:py-32 xl:py-48 relative overflow-hidden">
          <div className="absolute inset-0 z-0 bg-gradient-to-br from-primary/10 via-background to-accent/10 animated-gradient opacity-50" />
          <div className="absolute inset-0 z-0">
            {heroImage && (
              <Image
                src={heroImage.imageUrl}
                alt={heroImage.description}
                data-ai-hint={heroImage.imageHint}
                fill
                className="object-cover opacity-20"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-transparent" />
          </div>
          <div className="container px-4 md:px-6 relative z-10">
            <div className="grid gap-6 lg:grid-cols-[1fr_400px] lg:gap-12 xl:grid-cols-[1fr_600px]">
              <div className="flex flex-col justify-center space-y-4 animate-in fade-in slide-in-from-left-8 duration-700">
                <div className="space-y-2">
                  <h1 className="text-3xl font-bold tracking-tighter sm:text-5xl xl:text-6xl/none font-headline">
                    SAMVEDNA
                  </h1>
                  <p className="text-xl text-muted-foreground font-headline">
                    Bridging Worlds Through Sign
                  </p>
                  <p className="max-w-[600px] text-foreground md:text-xl">
                    An AI-driven platform for real-time sign language translation, learning, and communication. Empowering the deaf and mute community with technology.
                  </p>
                </div>
                <div className="flex flex-col gap-2 min-[400px]:flex-row">
                  <Button asChild size="lg">
                    <Link href="/login">Join Now</Link>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="w-full py-12 md:py-24 lg:py-32 bg-accent">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center">
              <div className="space-y-2">
                <div className="inline-block rounded-lg bg-card px-3 py-1 text-sm shadow-sm">Key Features</div>
                <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline">Communicate Without Barriers</h2>
                <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                  SAMVEDNA leverages cutting-edge AI to provide a seamless communication experience for everyone.
                </p>
              </div>
            </div>
            <div className="mx-auto grid max-w-5xl items-start gap-8 sm:grid-cols-2 md:gap-12 lg:max-w-none lg:grid-cols-4 mt-12">
              {features.map((feature, index) => (
                <div 
                  key={index}
                  className="grid gap-1 text-center p-6 rounded-lg bg-card shadow-md hover:shadow-xl transition-all duration-300 hover:scale-105 animate-in fade-in slide-in-from-bottom-8"
                  style={{ animationDelay: `${index * 150}ms` }}
                >
                  <div className="flex justify-center items-center mb-4">{feature.icon}</div>
                  <h3 className="text-lg font-bold font-headline">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
        
        <section id="translate" className="w-full py-12 md:py-24 lg:py-32">
            <div className="container px-4 md:px-6">
                 <div className="flex flex-col items-center justify-center space-y-4 text-center">
                    <div className="space-y-2">
                        <div className="inline-block rounded-lg bg-primary/10 text-primary px-3 py-1 text-sm font-medium">Try It Now</div>
                        <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline">Live Translation Tools</h2>
                        <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                            Experience the power of SAMVEDNA firsthand. Use our translation tools below to see how easy communication can be.
                        </p>
                    </div>
                </div>
                <div className="mt-12">
                    <HomeTranslateSection />
                </div>
            </div>
        </section>

        <section className="w-full py-12 md:py-24 lg:py-32 bg-accent">
          <div className="container grid items-center justify-center gap-4 px-4 text-center md:px-6">
            <div className="space-y-3">
              <h2 className="text-3xl font-bold tracking-tighter md:text-4xl/tight font-headline">
                Ready to Start Your Journey?
              </h2>
              <p className="mx-auto max-w-[600px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                Create an account and explore a new world of communication. It's free to get started.
              </p>
            </div>
            <div className="mx-auto w-full max-w-sm space-y-2">
              <Button asChild size="lg" className="w-full">
                <Link href="/login">Sign Up for Free</Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      <footer className="flex flex-col gap-2 sm:flex-row py-6 w-full shrink-0 items-center px-4 md:px-6 border-t">
        <p className="text-xs text-muted-foreground">&copy; 2024 SAMVEDNA. All rights reserved.</p>
        <nav className="sm:ml-auto flex gap-4 sm:gap-6">
          <Link href="#" className="text-xs hover:underline underline-offset-4" prefetch={false}>
            Terms of Service
          </Link>
          <Link href="#" className="text-xs hover:underline underline-offset-4" prefetch={false}>
            Privacy
          </Link>
        </nav>
      </footer>
    </div>
  );
}
