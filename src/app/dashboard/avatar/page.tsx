import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Save } from "lucide-react";
import Image from "next/image";

const avatarImage = PlaceHolderImages.find(img => img.id === 'avatar-placeholder');

export default function AvatarPage() {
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
              <RadioGroup defaultValue="tone2" className="flex gap-2 flex-wrap">
                {['#6a473c', '#ad735c', '#c39177', '#f1c2a8', '#ffe4d3'].map((color, i) => (
                  <RadioGroupItem
                    key={i}
                    value={`tone${i + 1}`}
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
              <Select defaultValue="short">
                <SelectTrigger id="hair-style">
                  <SelectValue placeholder="Select hair style" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="short">Short</SelectItem>
                  <SelectItem value="long">Long</SelectItem>
                  <SelectItem value="buzzcut">Buzz Cut</SelectItem>
                  <SelectItem value="ponytail">Ponytail</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="clothing">Clothing</Label>
              <Select defaultValue="tshirt">
                <SelectTrigger id="clothing">
                  <SelectValue placeholder="Select clothing" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="tshirt">T-Shirt</SelectItem>
                  <SelectItem value="hoodie">Hoodie</SelectItem>
                  <SelectItem value="jacket">Jacket</SelectItem>
                  <SelectItem value="sweater">Sweater</SelectItem>
                </SelectContent>
              </Select>
            </div>
             <Button className="w-full">
              <Save className="mr-2" /> Save Changes
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
