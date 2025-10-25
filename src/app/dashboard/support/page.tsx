
'use client';

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { LifeBuoy, Mail, Phone } from "lucide-react";

const faqs = [
    {
        question: "What is SAMVEDNA?",
        answer: "SAMVEDNA is an AI-powered platform for real-time sign language translation, learning, and communication, designed to empower the deaf and mute community."
    },
    {
        question: "How does the real-time translation work?",
        answer: "Our platform uses your device's camera to capture sign language gestures and our advanced AI model translates them into text and speech in real-time."
    },
    {
        question: "Can I use SAMVEDNA to learn sign language?",
        answer: "Yes! We offer a comprehensive set of interactive learning modules, quizzes, and progress tracking to help you master sign language at your own pace."
    },
    {
        question: "How do I customize my avatar?",
        answer: "You can personalize your 3D avatar from the 'Avatar' section in your dashboard. You can change skin tone, hairstyle, and clothing."
    },
    {
        question: "Is my data secure?",
        answer: "We take data privacy and security very seriously. All your data is encrypted and stored securely. Please refer to our Privacy Policy for more details."
    }
];

export default function SupportPage() {
    const { toast } = useToast();

    const handleContactSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        toast({
            title: "Message Sent!",
            description: "Our support team has received your message and will get back to you shortly.",
        });
        (e.target as HTMLFormElement).reset();
    };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
       <div className="space-y-1.5 mb-8">
            <h1 className="text-3xl font-bold font-headline flex items-center gap-2"><LifeBuoy className="w-8 h-8 text-primary"/> Support Center</h1>
            <p className="text-muted-foreground">We're here to help. Find answers to your questions or get in touch with our team.</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
                <Card>
                    <CardHeader>
                        <CardTitle className="font-headline">Frequently Asked Questions</CardTitle>
                    </CardHeader>
                    <CardContent>
                         <Accordion type="single" collapsible className="w-full">
                            {faqs.map((faq, index) => (
                                <AccordionItem value={`item-${index}`} key={index}>
                                    <AccordionTrigger className="text-left">{faq.question}</AccordionTrigger>
                                    <AccordionContent className="text-muted-foreground">
                                        {faq.answer}
                                    </AccordionContent>
                                </AccordionItem>
                            ))}
                        </Accordion>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader>
                        <CardTitle className="font-headline">Contact Us</CardTitle>
                        <CardDescription>
                            Can't find the answer you're looking for? Fill out the form below.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form className="space-y-4" onSubmit={handleContactSubmit}>
                            <div className="grid sm:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="name">Name</Label>
                                    <Input id="name" placeholder="Your Name" required />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="email">Email</Label>
                                    <Input id="email" type="email" placeholder="your.email@example.com" required/>
                                </div>
                            </div>
                             <div className="space-y-2">
                                <Label htmlFor="subject">Subject</Label>
                                <Input id="subject" placeholder="How can we help?" required/>
                            </div>
                             <div className="space-y-2">
                                <Label htmlFor="message">Message</Label>
                                <Textarea id="message" placeholder="Describe your issue or question..." required/>
                            </div>
                            <Button type="submit" className="w-full">Send Message</Button>
                        </form>
                    </CardContent>
                </Card>
            </div>
            <div className="space-y-8">
                <Card className="bg-accent/50">
                    <CardHeader>
                        <CardTitle className="font-headline">Contact Information</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-start gap-4">
                            <Phone className="w-5 h-5 mt-1 text-primary"/>
                            <div>
                                <h4 className="font-semibold">Toll-Free Number</h4>
                                <p className="text-muted-foreground text-sm">+1 (800) 555-0123</p>
                            </div>
                        </div>
                         <div className="flex items-start gap-4">
                            <Mail className="w-5 h-5 mt-1 text-primary"/>
                            <div>
                                <h4 className="font-semibold">Support Email</h4>
                                <p className="text-muted-foreground text-sm">support@samvedna.ai</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    </div>
  );
}
