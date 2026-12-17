import Link from 'next/link';
import { ArrowLeft, HeartPulse, Home, PhoneCall, Search, Stethoscope } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[calc(100vh-12rem)] max-w-3xl items-center px-4 py-16 sm:px-6 lg:px-8">
      <Card className="w-full overflow-hidden border-border/80 shadow-md">
        <CardContent className="flex flex-col items-center p-8 text-center sm:p-12">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-secondary text-primary">
            <HeartPulse className="h-8 w-8" />
          </div>

          <Badge variant="outline" className="mt-5 font-mono text-xs">
            Error 404 &middot; Route Not Found
          </Badge>

          <h1 className="mt-4 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            We Couldn&apos;t Locate That CareSync Page
          </h1>

          <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground sm:text-base">
            The specialist link, department, or route you opened may have moved or is no longer
            available. Use one of the verified CareSync paths below to continue.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button asChild>
              <Link href="/">
                <Home className="h-4 w-4" />
                Back to Home
              </Link>
            </Button>

            <Button variant="outline" asChild>
              <Link href="/doctors">
                <Search className="h-4 w-4" />
                Find Specialists
              </Link>
            </Button>

            <Button variant="outline" asChild>
              <Link href="/departments">
                <Stethoscope className="h-4 w-4" />
                Clinics &amp; Departments
              </Link>
            </Button>

            <Button variant="ghost" asChild>
              <Link href="/contact">
                <PhoneCall className="h-4 w-4" />
                Contact Support
              </Link>
            </Button>
          </div>

          <div className="mt-8 border-t border-border pt-5 text-xs text-muted-foreground">
            <Link
              href="/how-it-works"
              className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              See how CareSync booking works
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
