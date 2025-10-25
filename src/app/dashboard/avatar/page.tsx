
'use client';

import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Save } from "lucide-react";
import Image from "next/image";
import { useToast } from '@/hooks/use-toast';

const avatarImage = PlaceHolderImages.find(img => img.id === 'avatar-placeholder');

const skinTones = ['#6a473c', '#ad735c', '#c39177', '#f1c2a8', '#ffe4d3'];
const hairStyles = [
  { value: "short", label: "Short" },
  { value: "long", label: "Long" },
  { value: "buzzcut", label: "Buzz Cut" },
  { value: "ponytail", label: "Ponytail" }
];
const clothingOptions = [
  { value: "tshirt", label: "T-Shirt" },
  { value: "hoodie", label: "Hoodie" },
  { value: "jacket", label: "Jacket" },
  { value: "sweater", label: "Sweater" }
];


export default function AvatarPage() {
  const [skinTone, setSkinTone] = useState(skinTones[1]);
  const [hairStyle, setHairStyle] = useState(hairStyles[0].value);
  const [clothing, setClothing] = useState(clothingOptions[0].value);
  const { toast } = useToast();

  const handleSaveChanges = () => {
    toast({
      title: "Avatar Saved",
      description: "Your new look has been saved successfully!",
    });
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold font-headline">Avatar Customization</h1>
        <p className="text-muted-foreground">Personalize your 3D avatar's appearance.</p>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="font-headline">Avatar Preview</CardTitle>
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
                  style={{ backgroundColor: skinTone }}
                />
              )}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="font-headline">Customization Options</CardTitle>
            <CardDescription>Modify your avatar's features and clothing.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label>Skin Tone</Label>
              <RadioGroup value={skinTone} onValueChange={setSkinTone} className="flex gap-2 flex-wrap">
                {skinTones.map((color, i) => (
                  <RadioGroupItem
                    key={i}
                    value={color}
                    id={`tone${i + 1}`}
                    className="h-10 w-10 rounded-full border-2"
                    style={{ backgroundColor: color }}
                    aria-label={`skin tone ${i+1}`}
                  />
                ))}
              </RadioGroup>
            </div>
            <div className="space-y-2">
              <Label htmlFor="hair-style">Hair Style</Label>
              <Select value={hairStyle} onValueChange={setHairStyle}>
                <SelectTrigger id="hair-style">
                  <SelectValue placeholder="Select hair style" />
                </SelectTrigger>
                <SelectContent>
                  {hairStyles.map(style => (
                    <SelectItem key={style.value} value={style.value}>{style.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="clothing">Clothing</Label>
              <Select value={clothing} onValueChange={setClothing}>
                <SelectTrigger id="clothing">
                  <SelectValue placeholder="Select clothing" />
                </SelectTrigger>
                <SelectContent>
                  {clothingOptions.map(option => (
                     <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
             <Button className="w-full" onClick={handleSaveChanges}>
              <Save className="mr-2" /> Save Changes
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

  