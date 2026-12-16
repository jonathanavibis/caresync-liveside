import Link from 'next/link';
import { AlertTriangle, Sparkles, Stethoscope } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function AssistantPlaceholderPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-14 sm:px-6 lg:px-8">
      <Badge variant="secondary" className="gap-1.5">
        <Sparkles className="h-3.5 w-3.5 text-primary" />
        AI Health Assistant (Phase 7)
      </Badge>
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Gemini-Powered Symptom Triage &amp; Doctor Matcher</CardTitle>
          <CardDescription>
            Server-side Gemini triage guidance, department matching, and live CareSync specialist
            recommendations will be enabled in Phase 7.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <p>
              For medical emergencies (chest pain, difficulty breathing, severe bleeding), call{' '}
              <strong>999</strong> immediately.
            </p>
          </div>
          <Button asChild>
            <Link href="/doctors">
              <Stethoscope className="h-4 w-4" />
              Browse Verified Specialists Now
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
