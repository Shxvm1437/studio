import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Mic, CircleDot } from "lucide-react";
import Image from "next/image";

const avatarImage = PlaceHolderImages.find(img => img.id === 'avatar-placeholder');

export default function SpeechToSignPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold font-headline">Speech to Sign Language</h1>
        <p className="text-muted-foreground">Convert your spoken words into 3D sign language animations.</p>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="font-headline">Record Audio</CardTitle>
            <CardDescription>Press the button and start speaking clearly.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center gap-6 pt-10">
            <Button size="icon" className="w-24 h-24 rounded-full bg-red-600 hover:bg-red-700">
              <Mic className="w-12 h-12" />
              <span className="sr-only">Start Recording</span>
            </Button>
            <div className="flex items-center gap-2 text-muted-foreground">
                <CircleDot className="w-4 h-4 text-red-600 animate-pulse" />
                <span>Recording...</span>
            </div>
            <div className="w-full p-4 border rounded-lg bg-muted text-center">
              <p className="text-muted-foreground text-sm">Transcribed Text:</p>
              <p className="font-medium">"What time is the meeting?"</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="font-headline">3D Avatar Animation</CardTitle>
            <CardDescription>Watch the avatar perform the sign language.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="aspect-square bg-muted rounded-lg flex items-center justify-center relative overflow-hidden">
               {avatarImage && (
                <Image 
                  src={avatarImage.imageUrl} 
                  alt={avatarImage.description}
                  data-ai-hint={avatarImage.imageHint}
                  width={500}
                  height={500}
                  className="object-contain"
                />
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
