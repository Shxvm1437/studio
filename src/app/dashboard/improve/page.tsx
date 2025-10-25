import { ImproveTranslationForm } from "@/components/improve-translation-form";

export default function ImprovePage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold font-headline">AI-Driven Contextual Understanding</h1>
        <p className="text-muted-foreground">Refine translations by providing more context to our AI.</p>
      </div>
      <ImproveTranslationForm />
    </div>
  );
}
