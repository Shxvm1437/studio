'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Camera, Volume2, PlayCircle, PauseCircle, Mic, CircleDot, Type, Video, XCircle, AlertTriangle } from 'lucide-react';
import Image from 'next/image';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { useState, useRef, useEffect, useTransition } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { cn } from '@/lib/utils';
import { textToSignVideo } from '@/ai/flows/text-to-sign-video';
import { Skeleton } from '@/components/ui/skeleton';

const avatarImage = PlaceHolderImages.find((img) => img.id === 'avatar-placeholder');

function RealTimeTab() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [isTranslating, setIsTranslating] = useState(false);
  const [translatedText, setTranslatedText] = useState('');
  const [confidence, setConfidence] = useState(0);
  const { toast } = useToast();

  useEffect(() => {
    async function getCameraPermission() {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setHasCameraPermission(false);
        toast({
          variant: 'destructive',
          title: 'Camera Not Supported',
          description: 'Your browser does not support camera access.',
        });
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setHasCameraPermission(true);
      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
        toast({
          variant: 'destructive',
          title: 'Camera Access Denied',
          description: 'Please enable camera permissions in your browser settings.',
        });
      }
    }
    getCameraPermission();

    return () => {
      // Cleanup: stop camera stream when component unmounts
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [toast]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isTranslating) {
      setTranslatedText('Hello, how are you?');
      setConfidence(Math.floor(Math.random() * 10) + 90);
      interval = setInterval(() => {
        // Mock receiving new translations
        const phrases = ['I am doing well, thank you!', 'What is your name?', 'Let\'s learn sign language.'];
        const randomPhrase = phrases[Math.floor(Math.random() * phrases.length)];
        setTranslatedText(randomPhrase);
        setConfidence(Math.floor(Math.random() * 10) + 90);
      }, 5000);
    } else {
      setTranslatedText('');
    }
    return () => clearInterval(interval);
  }, [isTranslating]);


  return (
    <div className="grid gap-4 lg:grid-cols-2 mt-4">
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Camera Feed</CardTitle>
          <CardDescription>Position yourself clearly in the frame.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="aspect-video bg-muted rounded-lg flex items-center justify-center relative overflow-hidden">
            <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
            {hasCameraPermission === false && (
                <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center text-white p-4">
                    <Camera className="w-16 h-16 text-white/70 mb-4" />
                    <p className='font-semibold'>Camera access is required.</p>
                    <p className='text-sm text-center'>Please allow camera permissions to use real-time translation.</p>
                </div>
            )}
             {hasCameraPermission === true && !isTranslating && (
                 <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                    <Camera className="w-16 h-16 text-white/50" />
                 </div>
            )}
          </div>
          <div className="flex items-center gap-4 mt-4">
            <Button onClick={() => setIsTranslating(true)} disabled={isTranslating || !hasCameraPermission}>
              <PlayCircle className="mr-2" /> Start Translation
            </Button>
            <Button variant="outline" onClick={() => setIsTranslating(false)} disabled={!isTranslating}>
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
          <div className="h-[200px] bg-muted rounded-lg p-4 text-lg font-medium flex items-center justify-center">
            {isTranslating ? (
                <p>{translatedText}</p>
            ) : (
                <p className='text-muted-foreground text-sm'>Translation will appear here.</p>
            )}
          </div>
          <div className="mt-4 flex items-center justify-between">
            <span className="text-sm text-muted-foreground">
                {isTranslating ? `Confidence: ${confidence}%` : 'Confidence: --%'}
            </span>
            <Button variant="ghost" size="icon" disabled={!isTranslating}>
              <Volume2 />
              <span className="sr-only">Play audio</span>
            </Button>
          </div>
          <div className="mt-4 p-4 border rounded-lg bg-accent/50 min-h-[60px]">
            <h4 className="font-semibold text-sm">Contextual Notes</h4>
            <p className="text-xs text-muted-foreground mt-1">
              {isTranslating ? 'The AI is interpreting your gestures in real-time.' : 'Notes about the translation will appear here.'}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function TextToSignTab() {
  const [text, setText] = useState('');
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  const handleTranslate = () => {
    if (!text.trim()) {
      toast({ variant: 'destructive', title: 'Error', description: 'Please enter some text to translate.' });
      return;
    }
    setVideoUrl(null);
    startTransition(async () => {
      try {
        const result = await textToSignVideo(text);
        if (result?.video) {
          setVideoUrl(result.video);
        } else {
           throw new Error('Video generation failed. Please try again.');
        }
      } catch (e: any) {
        console.error(e);
        toast({
          variant: 'destructive',
          title: 'Translation Error',
          description: e.message || 'Could not generate video.',
        });
      }
    });
  };

  return (
    <div className="grid gap-4 lg:grid-cols-2 mt-4">
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Enter Your Text</CardTitle>
          <CardDescription>Type the word or phrase you want to translate.</CardDescription>
        </CardHeader>
        <CardContent>
          <Textarea 
            placeholder="Type here..." 
            className="min-h-[200px] text-base" 
            value={text}
            onChange={(e) => setText(e.target.value)}
            disabled={isPending}
          />
          <Button className="mt-4" onClick={handleTranslate} disabled={isPending}>
            <Type className="mr-2" /> 
            {isPending ? 'Translating...' : 'Translate to Sign'}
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
            {isPending ? (
              <div className="flex flex-col items-center text-muted-foreground">
                <Video className="w-16 h-16 mb-2 animate-pulse" />
                <p>Generating video...</p>
              </div>
            ) : videoUrl ? (
              <video src={videoUrl} className="w-full h-full object-contain" controls autoPlay loop />
            ) : avatarImage && (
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
  const [transcribedText, setTranscribedText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [isTranslating, startTranslation] = useTransition();
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const { toast } = useToast();

  const handleRecording = async () => {
    if (isRecording) {
      mediaRecorderRef.current?.stop();
      setIsRecording(false);
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        setIsRecording(true);
        setVideoUrl(null);
        setTranscribedText('');

        const recorder = new MediaRecorder(stream);
        mediaRecorderRef.current = recorder;
        let audioChunks: Blob[] = [];

        recorder.ondataavailable = (event) => {
          audioChunks.push(event.data);
        };

        recorder.onstop = async () => {
          // This is a placeholder for actual speech-to-text functionality
          // In a real app, you would send audioChunks to a speech-to-text API
          setIsRecording(false);
          stream.getTracks().forEach(track => track.stop());
          
          toast({ title: 'Processing audio...', description: 'Transcribing speech and generating video.'});

          // Mock transcription
          const mockText = "Hello, welcome to SAMVEDNA.";
          setTranscribedText(mockText);

          startTranslation(async () => {
            try {
               const result = await textToSignVideo(mockText);
               if (result?.video) {
                 setVideoUrl(result.video);
               } else {
                  throw new Error('Video generation failed. Please try again.');
               }
            } catch (e: any) {
              console.error(e);
              toast({
                variant: 'destructive',
                title: 'Translation Error',
                description: e.message || 'Could not generate video.',
              });
            }
          });
        };

        recorder.start();
      } catch (error) {
        console.error('Error accessing microphone:', error);
        toast({
          variant: 'destructive',
          title: 'Microphone Access Denied',
          description: 'Please enable microphone permissions in your browser settings.',
        });
      }
    }
  };


  return (
    <div className="grid gap-4 lg:grid-cols-2 mt-4">
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Record Audio</CardTitle>
          <CardDescription>Press the button and start speaking clearly.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center gap-6 pt-10">
           <Button 
            size="icon" 
            className={cn("w-24 h-24 rounded-full", isRecording ? "bg-red-600 hover:bg-red-700" : "")}
            onClick={handleRecording}
            disabled={isTranslating}
          >
            {isRecording ? <PauseCircle className="w-12 h-12" /> : <Mic className="w-12 h-12" />}
            <span className="sr-only">{isRecording ? "Stop Recording" : "Start Recording"}</span>
          </Button>
          {isRecording && (
            <div className="flex items-center gap-2 text-muted-foreground">
              <CircleDot className="w-4 h-4 text-red-600 animate-pulse" />
              <span>Recording...</span>
            </div>
          )}
          <div className="w-full p-4 border rounded-lg bg-muted text-center min-h-[80px]">
            <p className="text-muted-foreground text-sm">Transcribed Text:</p>
            <p className="font-medium">{transcribedText || "..."}</p>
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
            {isTranslating ? (
              <div className="flex flex-col items-center text-muted-foreground">
                <Video className="w-16 h-16 mb-2 animate-pulse" />
                <p>Generating video...</p>
              </div>
            ) : videoUrl ? (
              <video src={videoUrl} className="w-full h-full object-contain" controls autoPlay loop />
            ) : avatarImage && (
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
        <TabsList className="grid w-full grid-cols-3">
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
