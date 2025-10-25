'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Camera, Volume2, PlayCircle, PauseCircle, Mic, CircleDot, Type } from 'lucide-react';
import Image from 'next/image';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';

const cameraFeedImage = PlaceHolderImages.find((img) => img.id === 'camera-feed-placeholder');
const avatarImage = PlaceHolderImages.find((img) => img.id === 'avatar-placeholder');

function RealTimeTab() {
  return (
    <div className="grid gap-4 lg:grid-cols-2 mt-4">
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
          <div className="h-[200px] bg-muted rounded-lg p-4 text-lg font-medium">Hello, how are you?</div>
          <div className="mt-4 flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Confidence: 92%</span>
            <Button variant="ghost" size="icon">
              <Volume2 />
              <span className="sr-only">Play audio</span>
            </Button>
          </div>
          <div className="mt-4 p-4 border rounded-lg bg-accent/50">
            <h4 className="font-semibold text-sm">Contextual Notes</h4>
            <p className="text-xs text-muted-foreground mt-1">
              The gesture for "how" was interpreted in the context of a greeting.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function TextToSignTab() {
  return (
    <div className="grid gap-4 lg:grid-cols-2 mt-4">
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Enter Your Text</CardTitle>
          <CardDescription>Type the word or phrase you want to translate.</CardDescription>
        </CardHeader>
        <CardContent>
          <Textarea placeholder="Type here..." className="min-h-[200px] text-base" />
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
  );
}

function SpeechToSignTab() {
  return (
    <div className="grid gap-4 lg:grid-cols-2 mt-4">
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
  );
}

export default function TranslatePage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold font-headline">Translation Tools</h1>
        <p className="text-muted-foreground">Translate sign language, text, and speech.</p>
      </div>

      <Tabs defaultValue="real-time" className="w-full">
        <TabsList>
          <TabsTrigger value="real-time">
            <Camera className="mr-2" /> Real-time
          </TabsTrigger>
          <TabsTrigger value="text-to-sign">
            <Type className="mr-2" /> Text to Sign
          </TabsTrigger>
          <TabsTrigger value="speech-to-sign">
            <Mic className="mr-2" /> Speech to Sign
          </TabsTrigger>
        </TabsList>
        <TabsContent value="real-time">
          <RealTimeTab />
        </TabsContent>
        <TabsContent value="text-to-sign">
          <TextToSignTab />
        </TabsContent>
        <TabsContent value="speech-to-sign">
          <SpeechToSignTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}
