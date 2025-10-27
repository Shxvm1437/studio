
'use client';

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Mail, Phone } from 'lucide-react';
import appData from '@/lib/app-data.json';

const { faqs } = appData;

export default function SupportPage() {
  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <div className="text-center space-y-2 mb-12">
        <h1 className="text-4xl font-bold font-headline tracking-tight">Support Center</h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          We're here to help. Find answers to common questions or get in touch with our team.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-2">
          <h2 className="text-2xl font-bold font-headline mb-4">Frequently Asked Questions</h2>
          <Accordion type="single" collapsible className="w-full">
            {faqs.map((faq, index) => (
              <AccordionItem value={`item-${index}`} key={index}>
                <AccordionTrigger className="text-left font-semibold">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>

        <div className="space-y-6">
           <h2 className="text-2xl font-bold font-headline mb-4">Contact Us</h2>
          <Card>
            <CardHeader>
              <CardTitle className='font-headline'>Email Support</CardTitle>
              <CardDescription>
                Best for non-urgent inquiries.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild className="w-full">
                <a href="mailto:support@samvedna.app">
                  <Mail className="mr-2" /> Email Us
                </a>
              </Button>
               <p className="text-xs text-muted-foreground mt-2 text-center">We typically respond within 24 hours.</p>
            </CardContent>
          </Card>
           <Card>
            <CardHeader>
              <CardTitle className='font-headline'>Phone Support</CardTitle>
              <CardDescription>
                For urgent issues.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild variant="outline" className="w-full">
                <a href="tel:+1234567890">
                  <Phone className="mr-2" /> Call Us
                </a>
              </Button>
               <p className="text-xs text-muted-foreground mt-2 text-center">Available Mon-Fri, 9am-5pm.</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
