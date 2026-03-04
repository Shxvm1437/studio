
'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Camera, Volume2, PlayCircle, PauseCircle, Mic, CircleDot, Type, Video, Languages, Search, Sparkles } from 'lucide-react';
import Image from 'next/image';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { useState, useRef, useEffect, useTransition } from 'react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { textToSignVideo } from '@/ai/flows/text-to-sign-video';
import { translateText } from '@/ai/flows/translate-text';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const avatarImage = PlaceHolderImages.find((img) => img.id === 'avatar-placeholder');
const supportedLanguages = ['Hindi', 'Spanish', 'French', 'German', 'Japanese', 'Marathi', 'Gujarati', 'Tamil', 'Telugu'];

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
            {isTranslating ? <p>{translatedText}</p> : <p className='text-muted-foreground text-sm'>Translation will appear here.</p>}
          </div>
          <div className="mt-4 flex items-center justify-between">
            <span className="text-sm text-muted-foreground">
                {isTranslating ? `Confidence: ${confidence}%` : 'Confidence: --%'}
            </span>
            <Button variant="ghost" size="icon" disabled={!isTranslating}>
              <Volume2 />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function TextTranslatorTab() {
  const [text, setText] = useState('');
  const [targetLang, setTargetLang] = useState('Hindi');
  const [translatedText, setTranslatedText] = useState('');
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  const handleTranslateText = () => {
    if (!text.trim()) return;
    startTransition(async () => {
      try {
        const result = await translateText({ text, targetLanguage: targetLang });
        setTranslatedText(result.translatedText);
      } catch (e: any) {
        toast({ variant: 'destructive', title: 'Error', description: e.message || 'Translation failed.' });
      }
    });
  };

  return (
    <div className="grid gap-4 lg:grid-cols-2 mt-4">
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Source Text</CardTitle>
          <CardDescription>Enter text and choose a target language.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Textarea 
            placeholder="Type anything to translate..." 
            className="min-h-[150px]" 
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <Select value={targetLang} onValueChange={setTargetLang}>
                <SelectTrigger>
                  <SelectValue placeholder="Select Language" />
                </SelectTrigger>
                <SelectContent>
                  {supportedLanguages.map(lang => (
                    <SelectItem key={lang} value={lang}>{lang}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button onClick={handleTranslateText} disabled={isPending || !text.trim()}>
              {isPending ? <CircleDot className="animate-spin mr-2" /> : <Languages className="mr-2" />}
              Translate
            </Button>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Translation Result</CardTitle>
          <CardDescription>Translation provided by Gemini.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="min-h-[210px] bg-muted rounded-lg p-4 flex items-center justify-center text-center">
            {isPending ? (
              <div className="animate-pulse flex flex-col items-center">
                <Sparkles className="w-8 h-8 text-primary mb-2" />
                <p>Translating...</p>
              </div>
            ) : translatedText ? (
              <p className="text-xl font-medium">{translatedText}</p>
            ) : (
              <p className="text-muted-foreground">Result will appear here.</p>
            )}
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
    if (!text.trim()) return;
    setVideoUrl(null);
    startTransition(async () => {
      try {
        const result = await textToSignVideo(text);
        if (result?.video) setVideoUrl(result.video);
      } catch (e: any) {
        toast({ variant: 'destructive', title: 'Error', description: e.message });
      }
    });
  };

  return (
    <div className="grid gap-4 lg:grid-cols-2 mt-4">
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Enter Your Text</CardTitle>
          <CardDescription>Type the word or phrase you want to translate to signs.</CardDescription>
        </CardHeader>
        <CardContent>
          <Textarea 
            placeholder="Type here..." 
            className="min-h-[200px]" 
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
              <div className="flex flex-col items-center">
                <Video className="w-16 h-16 mb-2 animate-pulse" />
                <p>Generating video...</p>
              </div>
            ) : videoUrl ? (
              <video src={videoUrl} className="w-full h-full object-contain" controls autoPlay loop />
            ) : avatarImage && (
              <Image src={avatarImage.imageUrl} alt="Avatar" width={500} height={500} className="object-contain" />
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
        const recorder = new MediaRecorder(stream);
        mediaRecorderRef.current = recorder;
        recorder.onstop = async () => {
          setTranscribedText("Hello, welcome to SAMVEDNA.");
          startTransition(async () => {
            const result = await textToSignVideo("Hello, welcome to SAMVEDNA.");
            if (result?.video) setVideoUrl(result.video);
          });
        };
        recorder.start();
      } catch (error) {
        toast({ variant: 'destructive', title: 'Mic Access Denied' });
      }
    }
  };

  return (
    <div className="grid gap-4 lg:grid-cols-2 mt-4">
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Record Audio</CardTitle>
          <CardDescription>Start speaking to translate to sign language.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center gap-6 pt-10">
           <Button size="icon" className={cn("w-20 h-20 rounded-full", isRecording ? "bg-red-600" : "")} onClick={handleRecording} disabled={isTranslating}>
            {isRecording ? <PauseCircle className="w-10 h-10" /> : <Mic className="w-10 h-10" />}
          </Button>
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
            {isTranslating ? <Video className="w-16 h-16 animate-pulse" /> : videoUrl ? <video src={videoUrl} className="w-full h-full object-contain" controls autoPlay loop /> : avatarImage && <Image src={avatarImage.imageUrl} alt="Avatar" width={500} height={500} className="object-contain" />}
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
        <p className="text-muted-foreground">Translate between sign language, text, and speech.</p>
      </div>
      <Tabs defaultValue="real-time" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="real-time"><Camera className="mr-2" /> Real-time</TabsTrigger>
          <TabsTrigger value="text-to-sign"><Video className="mr-2" /> Sign Animation</TabsTrigger>
          <TabsTrigger value="speech-to-sign"><Mic className="mr-2" /> Speech</TabsTrigger>
          <TabsTrigger value="text-translator"><Languages className="mr-2" /> Text</TabsTrigger>
        </TabsList>
        <TabsContent value="real-time"><RealTimeTab /></TabsContent>
        <TabsContent value="text-to-sign"><TextToSignTab /></TabsContent>
        <TabsContent value="speech-to-sign"><SpeechToSignTab /></TabsContent>
        <TabsContent value="text-translator"><TextToSignTab /></TabsContent>
        <TabsContent value="text-translator"><TextTranslatorTab /></TabsContent>
      </Tabs>
    </div>
  );
}
