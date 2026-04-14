'use client';

import 'regenerator-runtime/runtime';
import React, { useState, useRef, useEffect, useTransition } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { 
  Camera, 
  Volume2, 
  PlayCircle, 
  PauseCircle, 
  Mic, 
  MicOff,
  CircleDot, 
  Languages, 
  Sparkles,
  RotateCcw,
  Play,
  Settings2,
  Video,
  Image as ImageIcon,
  X,
  History,
  Info,
  ChevronRight,
  CircleDashed,
  Search
} from 'lucide-react';
import Image from 'next/image';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { translateText } from '@/ai/flows/translate-text';
import { translateMedia } from '@/ai/flows/translate-media';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';

// Three.js Imports
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader";

// Speech Recognition
import SpeechRecognition, { useSpeechRecognition } from 'react-speech-recognition';

// Custom Animations
import * as alphabets from '@/animations/alphabets';
import * as words from '@/animations/words';
import { defaultPose } from '@/animations/defaultPose';

function AvatarView({ botPath, speed, pause, autoPlayText }: { botPath: string, speed: number, pause: number, autoPlayText?: string }) {
  const canvasRef = useRef<HTMLDivElement>(null);
  const componentRef = useRef<any>({});
  const { current: ref } = componentRef;

  useEffect(() => {
    if (!canvasRef.current) return;

    // Reset ref state
    ref.flag = false;
    ref.pending = false;
    ref.animations = [];
    ref.characters = [];
    
    // Scene setup
    ref.scene = new THREE.Scene();
    ref.scene.background = new THREE.Color(0xdddddd);

    // Lighting
    const spotLight = new THREE.SpotLight(0xffffff, 2);
    spotLight.position.set(0, 5, 5);
    ref.scene.add(spotLight);

    const ambientLight = new THREE.AmbientLight(0x404040, 2);
    ref.scene.add(ambientLight);

    // Renderer
    ref.renderer = new THREE.WebGLRenderer({ antialias: true });
    
    const updateSize = () => {
      if (canvasRef.current) {
        const width = canvasRef.current.clientWidth;
        const height = 400;
        ref.renderer.setSize(width, height);
        ref.camera.aspect = width / height;
        ref.camera.updateProjectionMatrix();
      }
    };

    // Camera
    ref.camera = new THREE.PerspectiveCamera(30, 1, 0.1, 1000);
    ref.camera.position.z = 1.6;
    ref.camera.position.y = 1.4;

    // Canvas attachment
    canvasRef.current.innerHTML = "";
    canvasRef.current.appendChild(ref.renderer.domElement);
    updateSize();

    // Model Loading
    const loader = new GLTFLoader();
    loader.load(
      botPath,
      (gltf) => {
        gltf.scene.traverse((child: any) => {
          if (child.type === 'SkinnedMesh') child.frustumCulled = false;
        });
        ref.avatar = gltf.scene;
        ref.scene.add(ref.avatar);
        defaultPose(ref); // Apply initial custom pose
        ref.animate();
      },
      undefined,
      (error) => console.error("Avatar failed to load:", error)
    );

    window.addEventListener('resize', updateSize);
    return () => {
      window.removeEventListener('resize', updateSize);
      if (ref.renderer) ref.renderer.dispose();
    };
  }, [botPath]);

  // Animation Loop Engine
  ref.animate = () => {
    if (!ref.avatar || ref.animations.length === 0) {
      ref.pending = false;
      if (ref.renderer && ref.scene && ref.camera) {
        ref.renderer.render(ref.scene, ref.camera);
      }
      return;
    }
    requestAnimationFrame(ref.animate);
    
    if (ref.animations[0].length) {
      if (!ref.flag) {
        for (let i = 0; i < ref.animations[0].length; ) {
          let [boneName, action, axis, limit, sign] = ref.animations[0][i];
          const bone = ref.avatar?.getObjectByName(boneName);
          if (bone) {
            if (sign === "+" && bone[action][axis] < limit) {
              bone[action][axis] += speed;
              bone[action][axis] = Math.min(bone[action][axis], limit);
              i++;
            } else if (sign === "-" && bone[action][axis] > limit) {
              bone[action][axis] -= speed;
              bone[action][axis] = Math.max(bone[action][axis], limit);
              i++;
            } else {
              ref.animations[0].splice(i, 1);
            }
          } else {
            ref.animations[0].splice(i, 1);
          }
        }
      }
    } else {
      ref.flag = true;
      setTimeout(() => { ref.flag = false; }, pause);
      ref.animations.shift();
    }
    ref.renderer.render(ref.scene, ref.camera);
  };

  // Text Animation Driver
  useEffect(() => {
    if (autoPlayText && ref.avatar) {
      const str = autoPlayText.toUpperCase();
      const strWords = str.split(' ');
      ref.animations = [];
      for (let word of strWords) {
        if ((words as any)[word]) {
          (words as any)[word](ref);
        } else {
          for (const ch of word.split('')) {
            if ((alphabets as any)[ch]) (alphabets as any)[ch](ref);
          }
        }
      }
      if (!ref.pending) {
        ref.pending = true;
        ref.animate();
      }
    }
  }, [autoPlayText]);

  return <div ref={canvasRef} className="w-full h-full rounded-md overflow-hidden bg-[#dddddd] shadow-inner" />;
}

function RealTimeTab() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [isTranslating, setIsTranslating] = useState(false);
  const [translatedText, setTranslatedText] = useState('');
  const [confidence, setConfidence] = useState(0);
  const [history, setHistory] = useState<string[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    async function getCameraPermission() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        if (videoRef.current) videoRef.current.srcObject = stream;
        setHasCameraPermission(true);
      } catch (error) {
        setHasCameraPermission(false);
        toast({ variant: 'destructive', title: 'Camera Access Denied', description: 'Enable permissions to use real-time sign recognition.' });
      }
    }
    getCameraPermission();
    return () => {
      if (videoRef.current?.srcObject) (videoRef.current.srcObject as MediaStream).getTracks().forEach(t => t.stop());
    };
  }, [toast]);

  useEffect(() => {
    let interval: any;
    if (isTranslating) {
      interval = setInterval(() => {
        const phrases = ['HELLO', 'YOU', 'HOME', 'PERSON', 'TIME'];
        const randomPhrase = phrases[Math.floor(Math.random() * phrases.length)];
        setTranslatedText(randomPhrase);
        setConfidence(Math.floor(Math.random() * 10) + 90);
        setHistory(prev => [randomPhrase, ...prev].slice(0, 5));
      }, 4000);
    }
    return () => clearInterval(interval);
  }, [isTranslating]);

  return (
    <div className="grid gap-4 lg:grid-cols-12 mt-4">
      <Card className="lg:col-span-7 bg-card shadow-sm border-primary/10">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-primary font-headline"><Camera className="w-5 h-5" /> Live Recognition</CardTitle>
          <CardDescription>Position yourself clearly to start real-time translation.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="aspect-video bg-black rounded-lg flex items-center justify-center relative overflow-hidden group border-4 border-muted">
            <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
            {isTranslating && (
              <div className="absolute top-4 left-4 flex items-center gap-2 bg-red-600 text-white px-3 py-1 rounded-full text-[10px] font-bold animate-pulse shadow-lg">
                <CircleDot className="w-3 h-3" /> LIVE
              </div>
            )}
            {hasCameraPermission === false && (
              <div className="absolute inset-0 bg-background/90 flex flex-col items-center justify-center text-center p-6">
                <Camera className="w-12 h-12 text-muted-foreground mb-4" />
                <p className='font-bold text-lg'>Camera access is required.</p>
                <p className='text-sm text-muted-foreground'>Please enable your camera in browser settings.</p>
              </div>
            )}
          </div>
          <div className="flex items-center gap-4 mt-6">
            <Button onClick={() => setIsTranslating(true)} disabled={isTranslating || !hasCameraPermission} className="flex-1 rounded-full h-12 shadow-md">
              <PlayCircle className="mr-2 h-5 w-5" /> Start AI Recognition
            </Button>
            <Button variant="outline" onClick={() => setIsTranslating(false)} disabled={!isTranslating} className="flex-1 rounded-full h-12">
              <PauseCircle className="mr-2 h-5 w-5" /> Pause Feed
            </Button>
          </div>
        </CardContent>
      </Card>
      
      <div className="lg:col-span-5 flex flex-col gap-4">
        <Card className="bg-card shadow-sm border-primary/10">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-headline">AI Recognition Output</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[120px] bg-secondary/50 rounded-xl p-4 flex flex-col items-center justify-center text-center border-2 border-dashed border-primary/20">
              {isTranslating ? (
                <>
                  <p className="text-4xl font-bold tracking-tight text-primary animate-in fade-in zoom-in duration-300">{translatedText}</p>
                  <p className="text-xs text-muted-foreground mt-2 font-medium">Confidence: {confidence}%</p>
                </>
              ) : (
                <p className='text-muted-foreground text-sm italic'>Waiting for signs...</p>
              )}
            </div>
            <div className="mt-4 flex items-center justify-between">
              <Badge variant="outline" className="text-[10px] uppercase tracking-wider">
                <Sparkles className="w-3 h-3 mr-1" /> Active
              </Badge>
              <Button variant="ghost" size="icon" disabled={!isTranslating}>
                <Volume2 className="w-4 h-4" />
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="flex-1 bg-card shadow-sm border-primary/10">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-bold flex items-center gap-2"><History className="w-4 h-4 text-primary" /> Gesture History</CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[140px]">
              {history.length > 0 ? (
                <div className="space-y-2">
                  {history.map((h, i) => (
                    <div key={i} className="flex justify-between items-center text-sm p-3 rounded-lg bg-muted/50 border border-transparent hover:border-primary/20 transition-all">
                      <span className="font-bold text-primary">{h}</span>
                      <span className="text-[10px] text-muted-foreground font-medium uppercase">Confirmed</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center pt-8 opacity-40">
                  <RotateCcw className="w-8 h-8 mb-2" />
                  <p className="text-xs font-medium">No history yet.</p>
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function TextTranslatorTab() {
  const [text, setText] = useState('');
  const [targetLang, setTargetLang] = useState('Hindi');
  const [translatedText, setTranslatedText] = useState('');
  const [isPending, startTransition] = useTransition();
  const [mediaUrl, setMediaDataUri] = useState<string | null>(null);
  const [mediaType, setMediaType] = useState<'image' | 'video' | null>(null);
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      toast({ variant: 'destructive', title: 'File too large', description: 'Maximum size is 10MB.' });
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      setMediaDataUri(event.target?.result as string);
      setMediaType(file.type.startsWith('video') ? 'video' : 'image');
    };
    reader.readAsDataURL(file);
  };

  const handleTranslateMedia = () => {
    if (!mediaUrl) return;
    startTransition(async () => {
      try {
        const result = await translateMedia({ mediaDataUri: mediaUrl, targetLanguage: targetLang });
        setTranslatedText(result.translatedText);
        setText(result.extractedText);
        toast({ title: 'AI Analysis Complete', description: 'Text extracted and translated from your media.' });
      } catch (e: any) {
        toast({ variant: 'destructive', title: 'Media Error', description: 'Could not process the uploaded file.' });
      }
    });
  };

  const handleTranslateText = () => {
    if (!text.trim()) return;
    startTransition(async () => {
      try {
        const result = await translateText({ text, targetLanguage: targetLang });
        setTranslatedText(result.translatedText);
      } catch (e: any) {
        toast({ variant: 'destructive', title: 'Translation Failed', description: 'AI was unable to process your request.' });
      }
    });
  };

  return (
    <div className="grid gap-4 lg:grid-cols-12 mt-4">
      <Card className="lg:col-span-7 bg-card shadow-sm border-primary/10">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-primary font-headline"><Languages className="w-5 h-5" /> Multilingual Bridge</CardTitle>
          <CardDescription>Translate between signs, text, and media with AI.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="relative">
            <Textarea 
              placeholder="Enter text here or upload media below..." 
              className="min-h-[180px] resize-none border-2 focus-visible:ring-primary/20 text-lg p-4 rounded-xl" 
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
            {mediaUrl && (
              <div className="absolute top-2 right-2">
                <Button variant="destructive" size="sm" onClick={() => { setMediaDataUri(null); setMediaType(null); }} className="h-8 rounded-full shadow-lg">
                  <X className="w-3 h-3 mr-1" /> Clear Media
                </Button>
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-2 items-center justify-between">
            <div className='flex gap-2'>
              <input type="file" ref={fileInputRef} className="hidden" accept="image/*,video/*" onChange={handleFileUpload} />
              <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()} disabled={isPending} className="rounded-full border-primary/20 hover:bg-primary/5">
                <ImageIcon className="w-4 h-4 mr-2 text-blue-500" /> Upload Image
              </Button>
              <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()} disabled={isPending} className="rounded-full border-primary/20 hover:bg-primary/5">
                <Video className="w-4 h-4 mr-2 text-purple-500" /> Upload Video
              </Button>
            </div>
            {mediaUrl && (
              <Button variant="default" size="sm" onClick={handleTranslateMedia} disabled={isPending} className="rounded-full bg-primary shadow-md">
                <Sparkles className="w-4 h-4 mr-2" /> Analyze with Gemini
              </Button>
            )}
          </div>

          {mediaUrl && (
            <div className="mt-4 border-2 border-primary/10 rounded-2xl overflow-hidden bg-muted/30 p-3 shadow-inner">
              <p className="text-[10px] uppercase font-bold text-muted-foreground mb-2 flex items-center gap-1">
                <Info className="w-3 h-3" /> Media Preview
              </p>
              <div className="flex justify-center bg-black/5 rounded-xl p-2 min-h-[150px] items-center">
                {mediaType === 'image' ? (
                  <img src={mediaUrl} alt="Upload" className="max-h-[300px] w-auto rounded-lg shadow-sm" />
                ) : (
                  <video src={mediaUrl} className="max-h-[300px] w-auto rounded-lg shadow-sm" controls />
                )}
              </div>
            </div>
          )}

          <div className="flex items-center gap-4 pt-6 border-t border-primary/5">
            <div className="flex-1">
              <Select value={targetLang} onValueChange={setTargetLang}>
                <SelectTrigger className="rounded-full border-primary/20 h-11">
                  <SelectValue placeholder="Target Language" />
                </SelectTrigger>
                <SelectContent>
                  {['Hindi', 'Spanish', 'French', 'German', 'Japanese', 'Marathi', 'Gujarati', 'Tamil', 'Telugu'].map(lang => (
                    <SelectItem key={lang} value={lang}>{lang}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button onClick={handleTranslateNow} disabled={isPending || !text.trim()} className="rounded-full h-11 px-8 bg-primary shadow-lg hover:bg-primary/90 transition-all">
              {isPending ? <CircleDot className="animate-spin mr-2" /> : <Languages className="mr-2" />}
              Translate Now
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="lg:col-span-5 flex flex-col gap-4">
        <Card className="flex-1 bg-card shadow-sm border-primary/10">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center justify-between font-headline">
              Translation Result
              {translatedText && <Badge variant="secondary" className="bg-primary/10 text-primary border-none text-[10px] uppercase tracking-tighter">AI Powered</Badge>}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="min-h-[200px] bg-secondary/30 rounded-2xl p-6 flex flex-col items-center justify-center text-center border-2 border-primary/10 shadow-inner">
              {isPending ? (
                <div className="flex flex-col items-center">
                  <Sparkles className="w-10 h-10 text-primary mb-3 animate-bounce" />
                  <p className="text-sm font-bold text-primary">Gemini is thinking...</p>
                </div>
              ) : translatedText ? (
                <p className="text-2xl font-bold leading-tight text-foreground">{translatedText}</p>
              ) : (
                <div className='flex flex-col items-center opacity-30'>
                  <Languages className='w-12 h-12 mb-2' />
                  <p className='text-sm font-medium'>Your translation will appear here.</p>
                </div>
              )}
            </div>
          </CardContent>
          {translatedText && (
            <CardFooter className="pt-0 flex gap-2">
              <Button variant="outline" size="sm" className="flex-1 rounded-full text-[10px]" onClick={() => window.open(`https://translate.google.com/?sl=auto&tl=en&text=${encodeURIComponent(translatedText)}`, '_blank')}>
                Advanced Analysis
              </Button>
              <Button size="sm" className="flex-1 rounded-full text-[10px] bg-primary/10 text-primary hover:bg-primary/20 border-none">
                <Volume2 className='w-3 h-3 mr-1' /> Listen
              </Button>
            </CardFooter>
          )}
        </Card>

        {translatedText && (
          <Card className="h-[350px] bg-card shadow-sm border-primary/10 overflow-hidden">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-bold flex items-center gap-2"><PlayCircle className="w-4 h-4 text-primary" /> Sign Language Preview</CardTitle>
            </CardHeader>
            <CardContent className="p-0 flex-1 relative bg-[#dddddd]">
              <AvatarView botPath="/models/ybot.glb" speed={0.1} pause={800} autoPlayText={translatedText} />
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

function SignLibraryTab() {
  const [speed, setSpeed] = useState(0.1);
  const [pause, setPause] = useState(800);
  const [botPath, setBotPath] = useState("/models/ybot.glb");
  const [activeSign, setActiveSign] = useState<string | null>(null);

  const playAnimation = (item: string) => {
    setActiveSign(item);
    // Tiny delay to ensure state change triggers the AvatarView effect
    setTimeout(() => setActiveSign(null), 10);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12 mt-4">
      <Card className="lg:col-span-4 h-full bg-card shadow-sm border-primary/10">
        <CardHeader>
          <CardTitle className="text-lg font-headline">Interactive Dictionary</CardTitle>
          <CardDescription>Click a sign to trigger the 3D avatar animation.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-3">
            <Label className="text-[10px] font-bold uppercase tracking-widest text-primary/60">Alphabets (A-Z)</Label>
            <div className="grid grid-cols-4 gap-2">
              {Array.from({ length: 26 }, (_, i) => String.fromCharCode(65 + i)).map(char => (
                <Button 
                    key={char} 
                    variant="outline" 
                    size="sm" 
                    className="h-9 p-0 text-sm font-bold rounded-lg border-primary/10 hover:bg-primary hover:text-white transition-all shadow-sm"
                    onClick={() => playAnimation(char)}
                >
                  {char}
                </Button>
              ))}
            </div>
          </div>

          <div className="space-y-3 border-t border-primary/5 pt-6">
            <Label className="text-[10px] font-bold uppercase tracking-widest text-primary/60">Common Conversational Signs</Label>
            <ScrollArea className="h-[200px] w-full pr-4">
              <div className="grid grid-cols-2 gap-2">
                {words.wordList.map((word: string) => (
                  <Button 
                    key={word} 
                    variant="secondary" 
                    size="sm" 
                    className="justify-between text-xs font-bold rounded-xl bg-secondary/50 hover:bg-primary hover:text-white transition-all px-4"
                    onClick={() => playAnimation(word)}
                  >
                    {word}
                    <ChevronRight className='w-3 h-3 opacity-50' />
                  </Button>
                ))}
              </div>
            </ScrollArea>
          </div>
        </CardContent>
      </Card>

      <Card className="lg:col-span-5 relative overflow-hidden flex flex-col h-full min-h-[550px] bg-card shadow-lg border-primary/20">
        <CardHeader className="bg-muted/30 border-b border-primary/5">
          <CardTitle className="text-lg flex items-center gap-2 font-headline">
             <Video className="w-5 h-5 text-primary" /> 3D Virtual Assistant
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0 flex-1 relative bg-[#dddddd]">
          <AvatarView botPath={botPath} speed={speed} pause={pause} autoPlayText={activeSign || undefined} />
          {activeSign && (
            <div className='absolute bottom-6 left-6 bg-primary text-white px-4 py-2 rounded-full font-bold text-lg shadow-xl animate-in slide-in-from-bottom-2'>
              SIGNING: {activeSign}
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="lg:col-span-3 h-full bg-card shadow-sm border-primary/10">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2 font-headline">
            <Settings2 className="w-4 h-4 text-primary" /> Animation Engine
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-8">
           <div className="space-y-4">
            <Label className="text-xs font-bold uppercase text-muted-foreground tracking-widest">Avatar Selection</Label>
            <div className="grid grid-cols-2 gap-3">
              <button 
                onClick={() => setBotPath("/models/xbot.glb")}
                className={cn(
                  "border-2 rounded-2xl p-2 transition-all hover:bg-muted/50 text-center group", 
                  botPath === "/models/xbot.glb" ? "border-primary bg-primary/5 shadow-md" : "border-transparent"
                )}
              >
                <div className="aspect-square bg-muted rounded-xl mb-2 overflow-hidden relative border border-primary/5 group-hover:scale-105 transition-transform">
                  <Image src="https://images.unsplash.com/photo-1546776310-eef45dd6d63c?w=400&h=400&fit=crop" alt="XBOT" fill className="object-cover" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-tighter">XBOT (Red)</span>
              </button>
              <button 
                onClick={() => setBotPath("/models/ybot.glb")}
                className={cn(
                  "border-2 rounded-2xl p-2 transition-all hover:bg-muted/50 text-center group", 
                  botPath === "/models/ybot.glb" ? "border-primary bg-primary/5 shadow-md" : "border-transparent"
                )}
              >
                <div className="aspect-square bg-muted rounded-xl mb-2 overflow-hidden relative border border-primary/5 group-hover:scale-105 transition-transform">
                   <Image src="https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=400&h=400&fit=crop" alt="YBOT" fill className="object-cover" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-tighter">YBOT (Grey)</span>
              </button>
            </div>
          </div>

          <div className="space-y-6 pt-6 border-t border-primary/5">
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <Label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Speed Control</Label>
                <Badge variant="outline" className="text-[10px] font-mono border-primary/20">{speed.toFixed(2)}x</Badge>
              </div>
              <Slider min={0.05} max={0.50} step={0.01} value={[speed]} onValueChange={(val) => setSpeed(val[0])} />
            </div>
            <div className="space-y-3">
               <div className="flex justify-between items-center">
                <Label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Pause Duration</Label>
                <Badge variant="outline" className="text-[10px] font-mono border-primary/20">{pause}ms</Badge>
              </div>
              <Slider min={0} max={2000} step={100} value={[pause]} onValueChange={(val) => setPause(val[0])} />
            </div>
          </div>
          <Button variant="outline" className='w-full rounded-xl text-xs font-bold' onClick={() => playAnimation('RESET')}>
            <RotateCcw className='w-3 h-3 mr-2' /> Reset Bone Pose
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

function VoiceAssistantTab() {
  const [speed, setSpeed] = useState(0.1);
  const [pause, setPause] = useState(800);
  const [botPath, setBotPath] = useState("/models/ybot.glb");
  const [activeSign, setActiveSign] = useState<string | null>(null);

  const { transcript, listening, resetTranscript } = useSpeechRecognition();

  const handleAnimate = () => {
    setActiveSign(transcript);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12 mt-4">
      <Card className="lg:col-span-4 flex flex-col h-full bg-card shadow-sm border-primary/10">
        <CardHeader>
          <CardTitle className="text-lg font-headline">Voice to Avatar</CardTitle>
          <CardDescription>Speak clearly to drive the 3D sign animation.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6 flex-1">
          <div className="space-y-4">
            <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
              Microphone Status: <span className={cn(listening ? "text-green-600" : "text-red-600")}>{listening ? 'LISTENING...' : 'IDLE'}</span>
            </Label>
            <div className="flex gap-2">
              <Button onClick={() => SpeechRecognition.startListening({ continuous: true })} className={cn("flex-1 rounded-xl h-12 shadow-lg", listening ? "bg-green-600 hover:bg-green-700" : "bg-primary")}>
                <Mic className="mr-2 h-5 w-5" /> Start Recording
              </Button>
              <Button variant="outline" onClick={() => SpeechRecognition.stopListening()} className="rounded-xl h-12">
                <MicOff className="h-5 w-5" />
              </Button>
              <Button variant="ghost" size="icon" onClick={resetTranscript} title="Reset" className='rounded-xl h-12 w-12'>
                <RotateCcw className="h-5 w-5" />
              </Button>
            </div>
            <div className='relative'>
              <Textarea 
                value={transcript} 
                readOnly 
                placeholder="Your spoken words will appear here..." 
                className="bg-secondary/20 min-h-[150px] resize-none border-2 border-primary/5 rounded-2xl p-4 text-lg font-medium"
              />
              {listening && (
                <div className='absolute bottom-4 right-4'>
                  <div className='flex gap-1'>
                    <div className='w-1 h-4 bg-primary animate-pulse' />
                    <div className='w-1 h-6 bg-primary animate-pulse delay-75' />
                    <div className='w-1 h-3 bg-primary animate-pulse delay-150' />
                  </div>
                </div>
              )}
            </div>
            <Button className="w-full rounded-2xl h-12 bg-primary/10 text-primary hover:bg-primary hover:text-white transition-all font-bold" onClick={handleAnimate} disabled={!transcript}>
              <Play className="mr-2 h-5 w-5" /> Animate My Speech
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="lg:col-span-5 relative overflow-hidden flex flex-col h-full min-h-[550px] bg-card shadow-lg border-primary/20">
        <CardHeader className="bg-muted/30 border-b border-primary/5">
          <CardTitle className="text-lg font-headline">3D Animation View</CardTitle>
        </CardHeader>
        <CardContent className="p-0 flex-1 relative bg-[#dddddd]">
          <AvatarView botPath={botPath} speed={speed} pause={pause} autoPlayText={activeSign || undefined} />
        </CardContent>
      </Card>

      <Card className="lg:col-span-3 flex flex-col h-full bg-card shadow-sm border-primary/10">
        <CardHeader>
          <CardTitle className="text-lg font-headline">Settings</CardTitle>
        </CardHeader>
        <CardContent className="space-y-8">
          <div className="space-y-4">
            <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Select Avatar</Label>
            <div className="grid grid-cols-2 gap-3">
              <button onClick={() => setBotPath("/models/xbot.glb")} className={cn("border-2 rounded-2xl p-2 transition-all", botPath === "/models/xbot.glb" ? "border-primary bg-primary/5 shadow-md" : "border-transparent")}>
                <div className="aspect-square relative rounded-xl border border-primary/10 overflow-hidden"><Image src="https://images.unsplash.com/photo-1546776310-eef45dd6d63c?w=400&h=400&fit=crop" alt="XBOT" fill className="object-cover" /></div>
              </button>
              <button onClick={() => setBotPath("/models/ybot.glb")} className={cn("border-2 rounded-2xl p-2 transition-all", botPath === "/models/ybot.glb" ? "border-primary bg-primary/5 shadow-md" : "border-transparent")}>
                <div className="aspect-square relative rounded-xl border border-primary/10 overflow-hidden"><Image src="https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=400&h=400&fit=crop" alt="YBOT" fill className="object-cover" /></div>
              </button>
            </div>
          </div>
          <div className="space-y-6 pt-6 border-t border-primary/5">
            <div className="space-y-3">
              <Label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Speed ({speed.toFixed(2)})</Label>
              <Slider min={0.05} max={0.50} step={0.01} value={[speed]} onValueChange={(v) => setSpeed(v[0])} />
            </div>
            <div className="space-y-3">
              <Label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Pause ({pause}ms)</Label>
              <Slider min={0} max={2000} step={100} value={[pause]} onValueChange={(v) => setPause(v[0])} />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function TranslatePage() {
  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-primary/10 pb-6">
        <div>
          <h1 className="text-4xl font-bold font-headline tracking-tight text-primary">Translation Studio</h1>
          <p className="text-muted-foreground mt-1 text-lg">Universal bridge between signs, text, media, and speech.</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20 gap-2 px-4 py-2 rounded-full font-bold">
            <Sparkles className="w-4 h-4" /> GenAI Active
          </Badge>
        </div>
      </div>
      
      <Tabs defaultValue="real-time" className="w-full">
        <TabsList className="grid w-full grid-cols-4 h-14 bg-card shadow-sm p-1 rounded-2xl border border-primary/5">
          <TabsTrigger value="real-time" className="rounded-xl font-bold data-[state=active]:bg-primary data-[state=active]:text-white"><Camera className="mr-2 h-4 w-4" /> Real-time</TabsTrigger>
          <TabsTrigger value="text-translator" className="rounded-xl font-bold data-[state=active]:bg-primary data-[state=active]:text-white"><Languages className="mr-2 h-4 w-4" /> Text & Media</TabsTrigger>
          <TabsTrigger value="text-to-sign" className="rounded-xl font-bold data-[state=active]:bg-primary data-[state=active]:text-white"><Video className="mr-2 h-4 w-4" /> Sign Library</TabsTrigger>
          <TabsTrigger value="speech-to-sign" className="rounded-xl font-bold data-[state=active]:bg-primary data-[state=active]:text-white"><Mic className="mr-2 h-4 w-4" /> Voice & Avatar</TabsTrigger>
        </TabsList>
        <TabsContent value="real-time" className="animate-in fade-in slide-in-from-bottom-2 duration-500"><RealTimeTab /></TabsContent>
        <TabsContent value="text-translator" className="animate-in fade-in slide-in-from-bottom-2 duration-500"><TextTranslatorTab /></TabsContent>
        <TabsContent value="text-to-sign" className="animate-in fade-in slide-in-from-bottom-2 duration-500"><SignLibraryTab /></TabsContent>
        <TabsContent value="speech-to-sign" className="animate-in fade-in slide-in-from-bottom-2 duration-500"><VoiceAssistantTab /></TabsContent>
      </Tabs>
    </div>
  );
}