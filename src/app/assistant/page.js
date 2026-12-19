'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  PhoneCall,
  ShieldAlert,
  Sparkles,
  Stethoscope,
} from 'lucide-react';
import { toast } from 'sonner';
import { apiFetch } from '@/lib/api';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { DoctorCard } from '@/components/shared/DoctorCard';

const EXAMPLE_SYMPTOMS = [
  'Throbbing one-sided headache with nausea and light sensitivity for 2 days',
  'Mild chest tightness and palpitations when climbing stairs since yesterday',
  'High fever and persistent dry cough in my 6-year-old child for 3 days',
  'Itchy red skin rash spreading on both forearms for one week',
  'Swollen painful right knee after playing football two days ago',
  'Frequent thirst, fatigue, and elevated fasting blood sugar readings',
];

const URGENCY_BADGE = {
  Emergency: 'destructive',
  Urgent: 'warning',
  Routine: 'success',
  'Self-Care': 'secondary',
};

export default function AiHealthAssistantPage() {
  const [symptoms, setSymptoms] = useState('');
  const [age, setAge] = useState('');
  const [duration, setDuration] = useState('');
  const [mode, setMode] = useState('');
  const [loading, setLoading] = useState(false);
  const [triage, setTriage] = useState(null);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    if (symptoms.trim().length < 5) {
      toast.error('Please describe your symptoms in at least a few words.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const res = await apiFetch('/api/ai/triage', {
        method: 'POST',
        body: {
          symptoms: symptoms.trim(),
          age: age.trim(),
          duration: duration.trim(),
          mode,
        },
      });
      setTriage(res.triage);
      toast.success('AI triage guidance ready');
    } catch (err) {
      const msg = err.message || 'Unable to run AI symptom triage right now.';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="max-w-3xl space-y-3">
        <Badge variant="secondary" className="gap-1.5">
          <Sparkles className="h-3.5 w-3.5 text-primary" />
          Powered by Server-Side Gemini AI
        </Badge>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          AI Health Assistant &amp; Specialist Triage
        </h1>
        <p className="text-base text-muted-foreground">
          Describe your symptoms to receive urgency guidance, emergency red-flag alerts, the best
          matching department, and real verified CareSync doctors you can book right away.
        </p>
      </div>

      {/* Emergency & Disclaimer Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <p className="text-xs leading-relaxed sm:text-sm">
            <strong>Informational Triage Only:</strong> CareSync AI does not diagnose medical
            conditions or prescribe medication. For severe chest pain, breathing trouble, stroke
            symptoms, or heavy bleeding, call <strong>999</strong> immediately.
          </p>
        </div>
        <Button size="sm" variant="destructive" className="shrink-0" asChild>
          <a href="tel:999">
            <PhoneCall className="h-3.5 w-3.5" />
            Emergency: 999
          </a>
        </Button>
      </div>

      {/* Symptom Form */}
      <Card>
        <CardHeader>
          <CardTitle>Describe Your Symptoms</CardTitle>
          <CardDescription>
            Rate limited to 10 triage requests per 15 minutes for clinical safety and fairness.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground">Quick symptom examples:</p>
            <div className="flex flex-wrap gap-2">
              {EXAMPLE_SYMPTOMS.map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => setSymptoms(sample)}
                  className="rounded-full border border-border bg-muted/50 px-3 py-1 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground cursor-pointer"
                >
                  {sample.length > 52 ? `${sample.slice(0, 52)}...` : sample}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="ai-symptoms">Symptoms &amp; Concerns</Label>
              <Textarea
                id="ai-symptoms"
                placeholder="Describe what you are feeling, where it hurts, fever readings, or relevant history..."
                value={symptoms}
                onChange={(e) => setSymptoms(e.target.value)}
                required
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="ai-age">Age (Optional)</Label>
                <Input
                  id="ai-age"
                  placeholder="e.g., 32"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="ai-duration">Duration (Optional)</Label>
                <Input
                  id="ai-duration"
                  placeholder="e.g., 3 days"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="ai-mode">Preferred Visit Mode</Label>
                <select
                  id="ai-mode"
                  value={mode}
                  onChange={(e) => setMode(e.target.value)}
                  className="flex h-10 w-full rounded-lg border border-input bg-card px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value="">Any (In-Person or Online)</option>
                  <option value="In-Person">In-Person Clinic</option>
                  <option value="Online">Online Telehealth</option>
                </select>
              </div>
            </div>

            {error && (
              <div className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {error}
              </div>
            )}

            <Button type="submit" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Analyzing with Gemini AI...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Get Triage Guidance &amp; Doctor Matches
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* AI Triage Results */}
      {triage && (
        <div className="space-y-6">
          {triage.isEmergency && (
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-red-400 bg-red-50 p-5 text-red-950 dark:border-red-900 dark:bg-red-950/60 dark:text-red-100 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3">
                <AlertCircle className="mt-0.5 h-6 w-6 shrink-0 text-red-600" />
                <div>
                  <h2 className="font-bold">Urgent / Emergency Warning</h2>
                  <p className="mt-1 text-sm">{triage.emergencyAdvice}</p>
                </div>
              </div>
              <Button variant="destructive" className="shrink-0" asChild>
                <a href="tel:999">
                  <PhoneCall className="h-4 w-4" />
                  Call 999 Now
                </a>
              </Button>
            </div>
          )}

          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <CardTitle>Triage Guidance</CardTitle>
                <Badge variant={URGENCY_BADGE[triage.urgencyLevel] || 'secondary'}>
                  Urgency: {triage.urgencyLevel}
                </Badge>
              </div>
              <CardDescription>{triage.triageSummary}</CardDescription>
            </CardHeader>

            <CardContent className="space-y-5">
              {!triage.isEmergency && triage.emergencyAdvice && (
                <div className="rounded-xl border border-border bg-muted/40 p-3.5 text-xs leading-relaxed text-muted-foreground">
                  <strong className="text-foreground">When to seek emergency care: </strong>
                  {triage.emergencyAdvice}
                </div>
              )}

              {(triage.nextSteps || []).length > 0 && (
                <div className="space-y-2">
                  <p className="text-sm font-semibold text-foreground">Recommended Next Steps</p>
                  <ul className="grid gap-2 sm:grid-cols-2">
                    {triage.nextSteps.map((step, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 rounded-lg border border-border bg-card p-3 text-xs text-muted-foreground"
                      >
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {triage.recommendedDepartment && (
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-primary/30 bg-secondary/40 p-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-primary">
                      Suggested CareSync Department
                    </p>
                    <p className="mt-0.5 text-lg font-bold text-foreground">
                      {triage.recommendedDepartment.name}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {triage.recommendedDepartment.description}
                    </p>
                  </div>
                  <Button variant="outline" asChild>
                    <Link href={`/doctors?department=${triage.recommendedDepartment.slug}`}>
                      Browse {triage.recommendedDepartment.name}
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              )}

              <p className="border-t border-border pt-3 text-xs italic text-muted-foreground">
                {triage.disclaimer}
              </p>
            </CardContent>
          </Card>

          {/* Real Verified Doctors Suggested from MongoDB */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-xl font-bold">
                <Stethoscope className="h-5 w-5 text-primary" />
                Verified Specialists Ready to Book
              </h2>
              <Link
                href={`/doctors?department=${triage.recommendedDepartment?.slug || ''}`}
                className="text-sm font-medium text-primary hover:underline"
              >
                View all matches
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {(triage.suggestedDoctors || []).map((doc) => (
                <DoctorCard key={doc._id} doctor={doc} />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
