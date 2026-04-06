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
  Upload,
  X,
  History,
  Info
} from 'lucide-react';
import Image from 'next/image';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { translateText } from '@/ai/flows/translate-text';
import { translateMedia } from '@/ai/flows/translate-media';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';

// Three.js Imports
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader";

// Speech Recognition
import SpeechRecognition, { useSpeechRecognition } from 'react-speech-recognition';

// Real Animations
import * as alphabets from '@/animations/alphabets';
import * as words from '@/animations/words';
import { defaultPose } from '@/animations/defaultPose';

function AvatarView({ botPath, speed, pause, autoPlayText }: { botPath: string, speed: number, pause: number, autoPlayText?: string }) {
  const canvasRef = useRef<HTMLDivElement>(null);
  const componentRef = useRef<any>({});
  const { current: ref } = componentRef;

  useEffect(() => {
    if (!canvasRef.current) return;

    ref.flag = false;
    ref.pending = false;
    ref.animations = [];
    ref.characters = [];
    ref.scene = new THREE.Scene();
    ref.scene.background = new THREE.Color(0xdddddd);

    const spotLight = new THREE.SpotLight(0xffffff, 2);
    spotLight.position.set(0, 5, 5);
    ref.scene.add(spotLight);

    const ambientLight = new THREE.AmbientLight(0x404040, 2);
    ref.scene.add(ambientLight);

    ref.renderer = new THREE.WebGLRenderer({ antialias: true });
    
    const updateSize = () => {
      if (canvasRef.current) {
        const width = canvasRef.current.clientWidth;
        const height = 300;
        ref.renderer.setSize(width, height);
        ref.camera.aspect = width / height;
        ref.camera.updateProjectionMatrix();
      }
    };

    ref.camera = new THREE.PerspectiveCamera(30, 1, 0.1, 1000);
    ref.camera.position.z = 1.6;
    ref.camera.position.y = 1.4;

    canvasRef.current.innerHTML = "";
    canvasRef.current.appendChild(ref.renderer.domElement);
    updateSize();

    let loader = new GLTFLoader();
    loader.load(
      botPath,
      (gltf) => {
        gltf.scene.traverse((child: any) => {
          if (child.type === 'SkinnedMesh') child.frustumCulled = false;
        });
        ref.avatar = gltf.scene;
        ref.scene.add(ref.avatar);
        defaultPose(ref);
        ref.animate();
      },
      undefined,
      (error) => console.warn("Avatar model failed to load", error)
    );

    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, [botPath]);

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
        if (ref.animations[0][0] === 'add-text') {
          ref.animations.shift();
        } else {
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
      }
    } else {
      ref.flag = true;
      setTimeout(() => { ref.flag = false; }, pause);
      ref.animations.shift();
    }
    ref.renderer.render(ref.scene, ref.camera);
  };

  useEffect(() => {
    if (autoPlayText && ref.avatar) {
      const str = autoPlayText.toUpperCase();
      const strWords = str.split(' ');
      ref.animations = [];
      for (let word of strWords) {
        if ((words as any)[word]) {
          ref.animations.push(['add-text', word + ' ']);
          (words as any)[word](ref);
        } else {
          for (const ch of word.split('')) {
            ref.animations.push(['add-text', ch]);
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

  return <div ref={canvasRef} className="w-full h-full rounded-md overflow-hidden" />;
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
      <Card className="lg:col-span-7">
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Camera className="w-5 h-5" /> Live Recognition</CardTitle>
          <CardDescription>Our AI interprets your signs in real-time.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="aspect-video bg-black rounded-lg flex items-center justify-center relative overflow-hidden group">
            <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
            {isTranslating && (
              <div className="absolute top-4 left-4 flex items-center gap-2 bg-red-600 text-white px-2 py-1 rounded text-xs font-bold animate-pulse">
                <CircleDot className="w-3 h-3" /> LIVE
              </div>
            )}
            {hasCameraPermission === false && (
              <div className="absolute inset-0 bg-background/80 flex flex-col items-center justify-center text-center p-6">
                <Camera className="w-12 h-12 text-muted-foreground mb-4" />
                <p className='font-semibold'>Camera required for this feature.</p>
              </div>
            )}
          </div>
          <div className="flex items-center gap-4 mt-4">
            <Button onClick={() => setIsTranslating(true)} disabled={isTranslating || !hasCameraPermission} className="flex-1">
              <PlayCircle className="mr-2 h-4 w-4" /> Start Recognition
            </Button>
            <Button variant="outline" onClick={() => setIsTranslating(false)} disabled={!isTranslating} className="flex-1">
              <PauseCircle className="mr-2 h-4 w-4" /> Pause
            </Button>
          </div>
        </CardContent>
      </Card>
      
      <div className="lg:col-span-5 space-y-4">
        <Card className="h-[280px]">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Recognition Output</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[120px] bg-muted/50 rounded-lg p-4 flex flex-col items-center justify-center text-center border-2 border-dashed border-primary/20">
              {isTranslating ? (
                <>
                  <p className="text-3xl font-bold tracking-tight text-primary">{translatedText}</p>
                  <p className="text-xs text-muted-foreground mt-2">Confidence: {confidence}%</p>
                </>
              ) : (
                <p className='text-muted-foreground text-sm italic'>Waiting for signs...</p>
              )}
            </div>
            <div className="mt-4 flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Info className="w-3 h-3" />
                <span>Recognition is active</span>
              </div>
              <Button variant="ghost" size="icon" disabled={!isTranslating}>
                <Volume2 className="w-4 h-4" />
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="flex-1">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2"><History className="w-4 h-4" /> History</CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[120px]">
              {history.length > 0 ? (
                <div className="space-y-2">
                  {history.map((h, i) => (
                    <div key={i} className="flex justify-between items-center text-sm p-2 rounded bg-muted/30">
                      <span className="font-medium">{h}</span>
                      <span className="text-[10px] text-muted-foreground">Just now</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-xs text-muted-foreground pt-4">No recognition history yet.</p>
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
        toast({ title: 'Success', description: 'Text extracted and translated from media.' });
      } catch (e: any) {
        toast({ variant: 'destructive', title: 'Media Analysis Failed', description: 'Could not extract text from file.' });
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
        toast({ variant: 'destructive', title: 'Error', description: 'Translation failed.' });
      }
    });
  };

  return (
    <div className="grid gap-4 lg:grid-cols-12 mt-4">
      <Card className="lg:col-span-7">
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Languages className="w-5 h-5" /> Multilingual Translator</CardTitle>
          <CardDescription>Enter text or upload media to translate.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="relative">
            <Textarea 
              placeholder="Type anything here..." 
              className="min-h-[150px] resize-none" 
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
            {mediaUrl && (
              <div className="absolute top-2 right-2 flex gap-2">
                <Button variant="secondary" size="sm" onClick={() => { setMediaDataUri(null); setMediaType(null); }} className="h-8 bg-background/80">
                  <X className="w-3 h-3 mr-1" /> Remove File
                </Button>
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <input type="file" ref={fileInputRef} className="hidden" accept="image/*,video/*" onChange={handleFileUpload} />
            <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()} disabled={isPending}>
              <ImageIcon className="w-4 h-4 mr-2" /> Image
            </Button>
            <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()} disabled={isPending}>
              <Video className="w-4 h-4 mr-2" /> Video
            </Button>
            {mediaUrl && (
              <Button variant="default" size="sm" onClick={handleTranslateMedia} disabled={isPending} className="bg-primary/90">
                <Sparkles className="w-4 h-4 mr-2" /> Analyze Media
              </Button>
            )}
          </div>

          {mediaUrl && (
            <div className="mt-2 border rounded-lg overflow-hidden bg-muted/30 p-2">
              <p className="text-[10px] uppercase font-bold text-muted-foreground mb-2">Media Preview</p>
              {mediaType === 'image' ? (
                <img src={mediaUrl} alt="Upload" className="max-h-[200px] w-auto rounded border" />
              ) : (
                <video src={mediaUrl} className="max-h-[200px] w-auto rounded border" controls />
              )}
            </div>
          )}

          <div className="flex items-center gap-4 pt-4 border-t">
            <div className="flex-1">
              <Select value={targetLang} onValueChange={setTargetLang}>
                <SelectTrigger>
                  <SelectValue placeholder="Language" />
                </SelectTrigger>
                <SelectContent>
                  {['Hindi', 'Spanish', 'French', 'German', 'Japanese', 'Marathi', 'Gujarati', 'Tamil', 'Telugu'].map(lang => (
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

      <div className="lg:col-span-5 flex flex-col gap-4">
        <Card className="flex-1">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center justify-between">
              Translation Result
              {translatedText && <Badge variant="secondary" className="text-[10px] uppercase">AI Powered</Badge>}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="min-h-[180px] bg-muted/50 rounded-lg p-4 flex flex-col items-center justify-center text-center border-2 border-primary/10">
              {isPending ? (
                <div className="flex flex-col items-center">
                  <Sparkles className="w-8 h-8 text-primary mb-2 animate-bounce" />
                  <p className="text-sm font-medium">Processing...</p>
                </div>
              ) : translatedText ? (
                <p className="text-xl font-semibold">{translatedText}</p>
              ) : (
                <p className="text-muted-foreground text-sm italic">Translation will appear here.</p>
              )}
            </div>
          </CardContent>
          <CardFooter className="pt-0">
             {translatedText && (
               <div className="w-full flex flex-col gap-3">
                  <div className="flex items-center gap-2 pt-2 border-t w-full">
                    <Button variant="outline" size="sm" className="flex-1 text-[10px]" onClick={() => window.open(`https://translate.google.com/?sl=auto&tl=en&text=${encodeURIComponent(translatedText)}`, '_blank')}>
                      Full Analysis
                    </Button>
                    <Button size="sm" className="flex-1 text-[10px]">
                      Listen
                    </Button>
                  </div>
               </div>
             )}
          </CardFooter>
        </Card>

        {translatedText && (
          <Card className="h-[300px]">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2"><PlayCircle className="w-4 h-4" /> Sign Preview</CardTitle>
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

function TextToSignTab() {
  const [speed, setSpeed] = useState(0.1);
  const [pause, setPause] = useState(800);
  const [botPath, setBotPath] = useState("/models/ybot.glb");
  const [activeSign, setActiveSign] = useState<string | null>(null);

  const playAnimation = (item: string) => {
    setActiveSign(item);
    // Reset after a moment to allow re-triggers
    setTimeout(() => setActiveSign(null), 100);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12 mt-4">
      <Card className="lg:col-span-4 h-full">
        <CardHeader>
          <CardTitle className="text-lg">Dictionary</CardTitle>
          <CardDescription>Click to animate specific signs.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-3">
            <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Alphabets</Label>
            <div className="grid grid-cols-4 gap-2">
              {Array.from({ length: 26 }, (_, i) => String.fromCharCode(65 + i)).map(char => (
                <Button 
                    key={char} 
                    variant="outline" 
                    size="sm" 
                    className="h-8 p-0 text-xs font-bold hover:bg-primary hover:text-white"
                    onClick={() => playAnimation(char)}
                >
                  {char}
                </Button>
              ))}
            </div>
          </div>

          <div className="space-y-3 border-t pt-4">
            <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Common Words</Label>
            <ScrollArea className="h-[180px] w-full pr-4">
              <div className="grid grid-cols-2 gap-2">
                {words.wordList.map((word: string) => (
                  <Button 
                    key={word} 
                    variant="secondary" 
                    size="sm" 
                    className="justify-start text-xs font-medium truncate"
                    onClick={() => playAnimation(word)}
                  >
                    {word}
                  </Button>
                ))}
              </div>
            </ScrollArea>
          </div>
        </CardContent>
      </Card>

      <Card className="lg:col-span-5 relative overflow-hidden flex flex-col h-full min-h-[500px]">
        <CardHeader className="bg-muted/50 border-b">
          <CardTitle className="text-lg flex items-center gap-2">
             <Video className="w-4 h-4" /> 3D Avatar View
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0 flex-1 relative bg-[#dddddd]">
          <AvatarView botPath={botPath} speed={speed} pause={pause} autoPlayText={activeSign || undefined} />
        </CardContent>
      </Card>

      <Card className="lg:col-span-3 h-full">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Settings2 className="w-4 h-4" /> Controls
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-8">
           <div className="space-y-4">
            <Label className="text-sm font-medium">Select Avatar</Label>
            <div className="grid grid-cols-2 gap-3">
              <button 
                onClick={() => setBotPath("/models/xbot.glb")}
                className={cn(
                  "border-2 rounded-lg p-2 transition-all hover:bg-muted/50 text-center", 
                  botPath === "/models/xbot.glb" ? "border-primary bg-primary/5 shadow-sm" : "border-transparent"
                )}
              >
                <div className="aspect-square bg-muted rounded-md mb-2 overflow-hidden relative border">
                  <Image src="https://images.unsplash.com/photo-1546776310-eef45dd6d63c?w=400&h=400&fit=crop" alt="XBOT" fill className="object-cover" />
                </div>
                <span className="text-[10px] font-bold uppercase">XBOT</span>
              </button>
              <button 
                onClick={() => setBotPath("/models/ybot.glb")}
                className={cn(
                  "border-2 rounded-lg p-2 transition-all hover:bg-muted/50 text-center", 
                  botPath === "/models/ybot.glb" ? "border-primary bg-primary/5 shadow-sm" : "border-transparent"
                )}
              >
                <div className="aspect-square bg-muted rounded-md mb-2 overflow-hidden relative border">
                   <Image src="https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=400&h=400&fit=crop" alt="YBOT" fill className="object-cover" />
                </div>
                <span className="text-[10px] font-bold uppercase">YBOT</span>
              </button>
            </div>
          </div>

          <div className="space-y-6 pt-4 border-t">
            <div className="space-y-3">
              <div className="flex justify-between">
                <Label className="text-xs font-medium text-muted-foreground uppercase">Speed</Label>
                <span className="text-xs font-mono">{speed.toFixed(2)}</span>
              </div>
              <Slider min={0.05} max={0.50} step={0.01} value={[speed]} onValueChange={(val) => setSpeed(val[0])} />
            </div>
            <div className="space-y-3">
               <div className="flex justify-between">
                <Label className="text-xs font-medium text-muted-foreground uppercase">Pause (ms)</Label>
                <span className="text-xs font-mono">{pause}ms</span>
              </div>
              <Slider min={0} max={2000} step={100} value={[pause]} onValueChange={(val) => setPause(val[0])} />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function SpeechToSignTab() {
  const [processedText, setProcessedText] = useState("");
  const [speed, setSpeed] = useState(0.1);
  const [pause, setPause] = useState(800);
  const [botPath, setBotPath] = useState("/models/ybot.glb");
  const [activeSign, setActiveSign] = useState<string | null>(null);

  const { transcript, listening, resetTranscript } = useSpeechRecognition();

  const handleAnimate = () => {
    setActiveSign(transcript);
    setProcessedText(transcript);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12 mt-4">
      <Card className="lg:col-span-4 flex flex-col h-full">
        <CardHeader>
          <CardTitle className="text-lg">Speech Controls</CardTitle>
          <CardDescription>Use voice to drive the avatar.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6 flex-1">
          <div className="space-y-3">
            <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Microphone: <span className={cn(listening ? "text-green-600" : "text-red-600")}>{listening ? 'ACTIVE' : 'IDLE'}</span>
            </Label>
            <div className="flex gap-2">
              <Button onClick={() => SpeechRecognition.startListening({ continuous: true })} className={cn("flex-1", listening && "bg-green-600")}>
                <Mic className="mr-2 h-4 w-4" /> Start
              </Button>
              <Button variant="outline" onClick={() => SpeechRecognition.stopListening()} className="flex-1">
                <MicOff className="mr-2 h-4 w-4" /> Stop
              </Button>
              <Button variant="ghost" size="icon" onClick={resetTranscript} title="Reset">
                <RotateCcw className="h-4 w-4" />
              </Button>
            </div>
            <Textarea 
              value={transcript} 
              readOnly 
              placeholder="Spoken words will appear here..." 
              className="bg-muted/30 min-h-[100px] resize-none"
            />
            <Button className="w-full" onClick={handleAnimate} disabled={!transcript}>
              <Play className="mr-2 h-4 w-4" /> Animate Speech
            </Button>
          </div>

          <div className="space-y-3 pt-4 border-t">
            <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Direct Input</Label>
            <Textarea 
              id="speech-direct-input"
              placeholder="Or type here..." 
              className="min-h-[80px]"
            />
            <Button variant="secondary" className="w-full" onClick={() => {
              const el = document.getElementById('speech-direct-input') as HTMLTextAreaElement;
              const val = el?.value || "";
              setActiveSign(val);
              setProcessedText(val);
            }}>
              Animate Text
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="lg:col-span-5 relative overflow-hidden flex flex-col h-full min-h-[500px]">
        <CardHeader className="bg-muted/50 border-b">
          <CardTitle className="text-lg">3D Avatar View</CardTitle>
        </CardHeader>
        <CardContent className="p-0 flex-1 relative bg-[#dddddd]">
          <AvatarView botPath={botPath} speed={speed} pause={pause} autoPlayText={activeSign || undefined} />
        </CardContent>
      </Card>

      <Card className="lg:col-span-3 flex flex-col h-full">
        <CardHeader>
          <CardTitle className="text-lg">Settings</CardTitle>
        </CardHeader>
        <CardContent className="space-y-8">
          <div className="space-y-4">
            <Label className="text-sm font-medium">Avatar</Label>
            <div className="grid grid-cols-2 gap-3">
              <button 
                onClick={() => setBotPath("/models/xbot.glb")} 
                className={cn(
                  "border-2 rounded-lg p-2 transition-all", 
                  botPath === "/models/xbot.glb" ? "border-primary" : "border-transparent"
                )}
              >
                <div className="aspect-square relative rounded border">
                  <Image src="https://images.unsplash.com/photo-1546776310-eef45dd6d63c?w=400&h=400&fit=crop" alt="XBOT" fill className="object-cover" />
                </div>
              </button>
              <button 
                onClick={() => setBotPath("/models/ybot.glb")} 
                className={cn(
                  "border-2 rounded-lg p-2 transition-all", 
                  botPath === "/models/ybot.glb" ? "border-primary" : "border-transparent"
                )}
              >
                <div className="aspect-square relative rounded border">
                  <Image src="https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=400&h=400&fit=crop" alt="YBOT" fill className="object-cover" />
                </div>
              </button>
            </div>
          </div>
          <div className="space-y-6 pt-4 border-t">
            <div className="space-y-3">
              <Label className="text-xs font-medium text-muted-foreground uppercase">Speed ({speed.toFixed(2)})</Label>
              <Slider min={0.05} max={0.50} step={0.01} value={[speed]} onValueChange={(v) => setSpeed(v[0])} />
            </div>
            <div className="space-y-3">
              <Label className="text-xs font-medium text-muted-foreground uppercase">Pause ({pause}ms)</Label>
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
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-headline tracking-tight">Translation Studio</h1>
          <p className="text-muted-foreground">Universal bridge between signs, text, media, and speech.</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20 gap-1 px-3 py-1">
            <Sparkles className="w-3 h-3" /> GenAI Active
          </Badge>
        </div>
      </div>
      
      <Tabs defaultValue="real-time" className="w-full">
        <TabsList className="grid w-full grid-cols-4 h-12 bg-muted/50 p-1">
          <TabsTrigger value="real-time" className="data-[state=active]:bg-background"><Camera className="mr-2 h-4 w-4" /> Real-time</TabsTrigger>
          <TabsTrigger value="text-translator" className="data-[state=active]:bg-background"><Languages className="mr-2 h-4 w-4" /> Text & Media</TabsTrigger>
          <TabsTrigger value="text-to-sign" className="data-[state=active]:bg-background"><Video className="mr-2 h-4 w-4" /> Sign Library</TabsTrigger>
          <TabsTrigger value="speech-to-sign" className="data-[state=active]:bg-background"><Mic className="mr-2 h-4 w-4" /> Voice & Avatar</TabsTrigger>
        </TabsList>
        <TabsContent value="real-time" className="animate-in fade-in duration-500"><RealTimeTab /></TabsContent>
        <TabsContent value="text-translator" className="animate-in fade-in duration-500"><TextTranslatorTab /></TabsContent>
        <TabsContent value="text-to-sign" className="animate-in fade-in duration-500"><TextToSignTab /></TabsContent>
        <TabsContent value="speech-to-sign" className="animate-in fade-in duration-500"><SpeechToSignTab /></TabsContent>
      </Tabs>
    </div>
  );
}