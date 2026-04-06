
'use client';

import 'regenerator-runtime/runtime';
import React, { useState, useRef, useEffect, useTransition } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { 
  Camera, 
  Volume2, 
  PlayCircle, 
  PauseCircle, 
  Mic, 
  MicOff,
  CircleDot, 
  Type, 
  Video, 
  Languages, 
  Sparkles,
  RotateCcw,
  Play,
  Settings2
} from 'lucide-react';
import Image from 'next/image';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { textToSignVideo } from '@/ai/flows/text-to-sign-video';
import { translateText } from '@/ai/flows/translate-text';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';

// Three.js Imports
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader";

// Speech Recognition
import SpeechRecognition, { useSpeechRecognition } from 'react-speech-recognition';

// Mock implementations for animations (User should provide these in src/animations/)
// In a real scenario, these would be imported from the user's Animations folder
const words: any = {
    wordList: ["HELLO", "GOODBYE", "PLEASE", "THANK YOU", "WATER", "FOOD", "HELP", "FRIEND", "SCHOOL", "FAMILY", "LOVE", "MOTHER", "FATHER", "YES", "NO"]
};
const alphabets: any = {};
const defaultPose = (ref: any) => { 
    if (!ref.avatar) return;
    // Set default rotation/position for bones
};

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
                <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center text-white p-4 text-center">
                    <Camera className="w-16 h-16 text-white/70 mb-4" />
                    <p className='font-semibold'>Camera access is required.</p>
                </div>
            )}
          </div>
          <div className="flex items-center gap-4 mt-4">
            <Button onClick={() => setIsTranslating(true)} disabled={isTranslating || !hasCameraPermission} className="flex-1">
              <PlayCircle className="mr-2" /> Start Translation
            </Button>
            <Button variant="outline" onClick={() => setIsTranslating(false)} disabled={!isTranslating} className="flex-1">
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
          <div className="h-[200px] bg-muted rounded-lg p-4 text-lg font-medium flex items-center justify-center text-center">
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
              <p className="text-muted-foreground text-sm">Result will appear here.</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function TextToSignTab() {
  const [speed, setSpeed] = useState(0.1);
  const [pause, setPause] = useState(800);
  const [botPath, setBotPath] = useState("/models/ybot.glb");
  const canvasRef = useRef<HTMLDivElement>(null);
  const componentRef = useRef<any>({});
  const { current: ref } = componentRef;

  useEffect(() => {
    if (!canvasRef.current) return;

    ref.flag = false;
    ref.pending = false;
    ref.animations = [];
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
        const height = 450;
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
          if (child.type === 'SkinnedMesh') {
            child.frustumCulled = false;
          }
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
    if (ref.animations.length === 0) {
      ref.pending = false;
      ref.renderer.render(ref.scene, ref.camera);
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
      setTimeout(() => {
        ref.flag = false;
      }, pause);
      ref.animations.shift();
    }
    ref.renderer.render(ref.scene, ref.camera);
  };

  const playAnimation = (item: string, type: 'alphabet' | 'word') => {
    if (!ref.avatar || ref.animations.length > 0) return;
    
    if (type === 'alphabet') {
        if (alphabets[item]) alphabets[item](ref);
    } else {
        if (words[item]) words[item](ref);
    }
    
    if (!ref.pending) {
        ref.pending = true;
        ref.animate();
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12 mt-4">
      {/* Learning Controls */}
      <Card className="lg:col-span-4 h-full">
        <CardHeader>
          <CardTitle className="font-headline text-lg">Interactive Learning</CardTitle>
          <CardDescription>Click on a letter or word to see the animation.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-3">
            <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Alphabets</Label>
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
              {Array.from({ length: 26 }, (_, i) => String.fromCharCode(65 + i)).map(char => (
                <Button 
                    key={char} 
                    variant="outline" 
                    size="sm" 
                    className="h-8 w-full p-0 text-xs font-bold hover:bg-primary hover:text-white"
                    onClick={() => playAnimation(char, 'alphabet')}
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
                    onClick={() => playAnimation(word, 'word')}
                  >
                    {word}
                  </Button>
                ))}
              </div>
            </ScrollArea>
          </div>
        </CardContent>
      </Card>

      {/* Animation Viewport */}
      <Card className="lg:col-span-5 relative overflow-hidden flex flex-col h-full min-h-[500px]">
        <CardHeader className="bg-muted/50 border-b">
          <CardTitle className="font-headline text-lg flex items-center gap-2">
             <Video className="w-4 h-4" /> 3D Avatar View
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0 flex-1 relative bg-[#dddddd]">
          <div ref={canvasRef} className="w-full h-full min-h-[400px]" />
        </CardContent>
      </Card>

      {/* Settings */}
      <Card className="lg:col-span-3 h-full">
        <CardHeader>
          <CardTitle className="font-headline text-lg flex items-center gap-2">
            <Settings2 className="w-4 h-4" /> Settings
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
                  <Image src="https://picsum.photos/seed/xbot-red/200/200" alt="XBOT" fill className="object-cover" />
                </div>
                <span className="text-xs font-bold uppercase tracking-tighter">XBOT (Red)</span>
              </button>
              <button 
                onClick={() => setBotPath("/models/ybot.glb")}
                className={cn(
                  "border-2 rounded-lg p-2 transition-all hover:bg-muted/50 text-center", 
                  botPath === "/models/ybot.glb" ? "border-primary bg-primary/5 shadow-sm" : "border-transparent"
                )}
              >
                <div className="aspect-square bg-muted rounded-md mb-2 overflow-hidden relative border">
                   <Image src="https://picsum.photos/seed/ybot-grey/200/200" alt="YBOT" fill className="object-cover" />
                </div>
                <span className="text-xs font-bold uppercase tracking-tighter">YBOT (Grey)</span>
              </button>
            </div>
          </div>

          <div className="space-y-6 pt-4 border-t">
            <div className="space-y-3">
              <div className="flex justify-between">
                <Label className="text-xs font-medium text-muted-foreground uppercase">Speed</Label>
                <span className="text-xs font-mono">{speed.toFixed(2)}</span>
              </div>
              <Slider 
                min={0.05} 
                max={0.50} 
                step={0.01} 
                value={[speed]} 
                onValueChange={(val) => setSpeed(val[0])} 
              />
            </div>

            <div className="space-y-3">
               <div className="flex justify-between">
                <Label className="text-xs font-medium text-muted-foreground uppercase">Pause (ms)</Label>
                <span className="text-xs font-mono">{pause}ms</span>
              </div>
              <Slider 
                min={0} 
                max={2000} 
                step={100} 
                value={[pause]} 
                onValueChange={(val) => setPause(val[0])} 
              />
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
  
  const canvasRef = useRef<HTMLDivElement>(null);
  const componentRef = useRef<any>({});
  const { current: ref } = componentRef;

  const {
    transcript,
    listening,
    resetTranscript,
  } = useSpeechRecognition();

  const { toast } = useToast();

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
        const height = 400;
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
          if (child.type === 'SkinnedMesh') {
            child.frustumCulled = false;
          }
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
    if (ref.animations.length === 0) {
      ref.pending = false;
      ref.renderer.render(ref.scene, ref.camera);
      return;
    }
    
    requestAnimationFrame(ref.animate);
    
    if (ref.animations[0].length) {
      if (!ref.flag) {
        if (ref.animations[0][0] === 'add-text') {
          setProcessedText(prev => prev + ref.animations[0][1]);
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
      setTimeout(() => {
        ref.flag = false;
      }, pause);
      ref.animations.shift();
    }
    ref.renderer.render(ref.scene, ref.camera);
  };

  const startSignAnimations = (inputText: string) => {
    if (!inputText || !ref.avatar) return;
    
    const str = inputText.toUpperCase();
    const strWords = str.split(' ');
    setProcessedText('');
    ref.animations = [];

    for (let word of strWords) {
      if (words[word]) {
        ref.animations.push(['add-text', word + ' ']);
        words[word](ref);
      } else {
        for (const [index, ch] of word.split('').entries()) {
          if (index === word.length - 1)
            ref.animations.push(['add-text', ch + ' ']);
          else 
            ref.animations.push(['add-text', ch]);
          if (alphabets[ch]) alphabets[ch](ref);
        }
      }
    }
    
    if (!ref.pending) {
      ref.pending = true;
      ref.animate();
    }
  };

  const handleStartListening = () => SpeechRecognition.startListening({ continuous: true });
  const handleStopListening = () => SpeechRecognition.stopListening();

  return (
    <div className="grid gap-6 lg:grid-cols-12 mt-4">
      {/* Controls Panel */}
      <Card className="lg:col-span-4 flex flex-col h-full">
        <CardHeader>
          <CardTitle className="font-headline text-lg">Speech Controls</CardTitle>
          <CardDescription>Use voice or text to drive the avatar animations.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6 flex-1">
          <div className="space-y-2">
            <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Processed Output</Label>
            <div className="min-h-[60px] p-3 bg-muted rounded-md text-sm font-medium border italic">
              {processedText || "Animation text will appear here..."}
            </div>
          </div>

          <div className="space-y-3">
            <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Speech Input: <span className={cn(listening ? "text-green-600" : "text-red-600")}>{listening ? 'ON' : 'OFF'}</span>
            </Label>
            <div className="flex gap-2">
              <Button 
                onClick={handleStartListening} 
                className={cn("flex-1", listening && "bg-green-600 hover:bg-green-700")}
              >
                <Mic className="mr-2 h-4 w-4" /> Start
              </Button>
              <Button 
                variant="outline" 
                onClick={handleStopListening} 
                className="flex-1"
              >
                <MicOff className="mr-2 h-4 w-4" /> Stop
              </Button>
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={resetTranscript}
                title="Reset Transcript"
              >
                <RotateCcw className="h-4 w-4" />
              </Button>
            </div>
            <Textarea 
              value={transcript} 
              readOnly 
              placeholder="Your speech will appear here..." 
              className="bg-muted/30 min-h-[100px]"
            />
            <Button className="w-full" onClick={() => startSignAnimations(transcript)} disabled={!transcript}>
              <Play className="mr-2 h-4 w-4" /> Animate Speech
            </Button>
          </div>

          <div className="space-y-3 pt-4 border-t">
            <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Direct Text Input</Label>
            <Textarea 
              id="text-input"
              placeholder="Type word or sentence..." 
              className="min-h-[100px]"
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  const val = (document.getElementById('text-input') as HTMLTextAreaElement).value;
                  startSignAnimations(val);
                }
              }}
            />
            <Button variant="secondary" className="w-full" onClick={() => {
              const val = (document.getElementById('text-input') as HTMLTextAreaElement).value;
              startSignAnimations(val);
            }}>
              Animate Text
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Animation Canvas */}
      <Card className="lg:col-span-5 relative overflow-hidden flex flex-col h-full min-h-[500px]">
        <CardHeader className="bg-muted/50 border-b">
          <CardTitle className="font-headline text-lg">3D Avatar View</CardTitle>
        </CardHeader>
        <CardContent className="p-0 flex-1 relative bg-[#dddddd]">
          <div ref={canvasRef} className="w-full h-full min-h-[400px]" />
        </CardContent>
      </Card>

      {/* Settings Panel */}
      <Card className="lg:col-span-3 flex flex-col h-full">
        <CardHeader>
          <CardTitle className="font-headline text-lg">Settings</CardTitle>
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
                  <Image src="https://picsum.photos/seed/xbot-red/200/200" alt="XBOT" fill className="object-cover" />
                </div>
                <span className="text-xs font-bold uppercase tracking-tighter">XBOT (Red)</span>
              </button>
              <button 
                onClick={() => setBotPath("/models/ybot.glb")}
                className={cn(
                  "border-2 rounded-lg p-2 transition-all hover:bg-muted/50 text-center", 
                  botPath === "/models/ybot.glb" ? "border-primary bg-primary/5 shadow-sm" : "border-transparent"
                )}
              >
                <div className="aspect-square bg-muted rounded-md mb-2 overflow-hidden relative border">
                   <Image src="https://picsum.photos/seed/ybot-grey/200/200" alt="YBOT" fill className="object-cover" />
                </div>
                <span className="text-xs font-bold uppercase tracking-tighter">YBOT (Grey)</span>
              </button>
            </div>
          </div>

          <div className="space-y-6 pt-4 border-t">
            <div className="space-y-3">
              <div className="flex justify-between">
                <Label className="text-sm font-medium">Speed</Label>
                <span className="text-xs font-mono">{speed.toFixed(2)}</span>
              </div>
              <Slider 
                min={0.05} 
                max={0.50} 
                step={0.01} 
                value={[speed]} 
                onValueChange={(val) => setSpeed(val[0])} 
              />
            </div>

            <div className="space-y-3">
               <div className="flex justify-between">
                <Label className="text-sm font-medium">Pause Time</Label>
                <span className="text-xs font-mono">{pause}ms</span>
              </div>
              <Slider 
                min={0} 
                max={2000} 
                step={100} 
                value={[pause]} 
                onValueChange={(val) => setPause(val[0])} 
              />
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
      <div>
        <h1 className="text-2xl font-bold font-headline">Translation Tools</h1>
        <p className="text-muted-foreground">Translate between sign language, text, and speech.</p>
      </div>
      <Tabs defaultValue="speech-to-sign" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="real-time"><Camera className="mr-2" /> Real-time</TabsTrigger>
          <TabsTrigger value="text-to-sign"><Video className="mr-2" /> Sign Animation</TabsTrigger>
          <TabsTrigger value="speech-to-sign"><Mic className="mr-2" /> Speech & Avatar</TabsTrigger>
          <TabsTrigger value="text-translator"><Languages className="mr-2" /> Text</TabsTrigger>
        </TabsList>
        <TabsContent value="real-time"><RealTimeTab /></TabsContent>
        <TabsContent value="text-to-sign"><TextToSignTab /></TabsContent>
        <TabsContent value="speech-to-sign"><SpeechToSignTab /></TabsContent>
        <TabsContent value="text-translator"><TextTranslatorTab /></TabsContent>
      </Tabs>
    </div>
  );
}
