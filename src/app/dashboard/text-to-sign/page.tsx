import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Type } from "lucide-react";
import Image from "next/image";

const avatarImage = PlaceHolderImages.find(img => img.id === 'avatar-placeholder');

export default function TextToSignPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold font-headline">Text to Sign Language</h1>
        <p className="text-muted-foreground">Convert written text into 3D sign language animations.</p>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="font-headline">Enter Your Text</CardTitle>
            <CardDescription>Type the word or phrase you want to translate.</CardDescription>
          </CardHeader>
          <CardContent>
            <Textarea 
              placeholder="Type here..." 
              className="min-h-[200px] text-base"
            />
            <Button className="mt-4">
              <Type className="mr-2" /> Translate to Sign
            </Button>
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
