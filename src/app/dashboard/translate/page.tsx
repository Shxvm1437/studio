import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Camera, Volume2, PlayCircle, PauseCircle } from "lucide-react";
import Image from "next/image";

const cameraFeedImage = PlaceHolderImages.find(img => img.id === 'camera-feed-placeholder');

export default function TranslatePage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold font-headline">Real-time Translation</h1>
        <p className="text-muted-foreground">Use your camera to translate sign language into text and speech.</p>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="font-headline">Camera Feed</CardTitle>
            <CardDescription>Position yourself clearly in the frame.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="aspect-video bg-muted rounded-lg flex items-center justify-center relative overflow-hidden">
              {cameraFeedImage ? (
                <Image 
                  src={cameraFeedImage.imageUrl} 
                  alt={cameraFeedImage.description}
                  data-ai-hint={cameraFeedImage.imageHint}
                  fill
                  className="object-cover"
                />
              ) : (
                <Camera className="w-16 h-16 text-muted-foreground" />
              )}
               <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                  <Camera className="w-16 h-16 text-white/50" />
               </div>
            </div>
            <div className="flex items-center gap-4 mt-4">
              <Button>
                <PlayCircle className="mr-2" /> Start Translation
              </Button>
              <Button variant="outline">
                <PauseCircle className="mr-2" /> Pause
              </Button>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="font-headline">Translated Output</CardTitle>
            <CardDescription>View the translated text and hear the audio.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[200px] bg-muted rounded-lg p-4 text-lg font-medium">
              Hello, how are you?
            </div>
            <div className="mt-4 flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Confidence: 92%</span>
              <Button variant="ghost" size="icon">
                <Volume2 />
                <span className="sr-only">Play audio</span>
              </Button>
            </div>
            <div className="mt-4 p-4 border rounded-lg bg-accent/50">
              <h4 className="font-semibold text-sm">Contextual Notes</h4>
              <p className="text-xs text-muted-foreground mt-1">The gesture for "how" was interpreted in the context of a greeting.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
