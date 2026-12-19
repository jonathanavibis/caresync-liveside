'use client';

import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Clock,
  Loader2,
  Mail,
  MapPin,
  Phone,
  PhoneCall,
  Send,
  TicketCheck,
} from 'lucide-react';
import { toast } from 'sonner';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

const HOTLINES = [
  {
    label: 'Patient Appointment Desk',
    number: '+880 9612-000999',
    hours: 'Daily, 8:00 AM – 10:00 PM (Asia/Dhaka)',
  },
  {
    label: 'Telehealth Technical Support',
    number: '+880 1711-009876',
    hours: 'Sat – Thu, 9:00 AM – 8:00 PM',
  },
  {
    label: 'Billing & Stripe Refunds',
    number: 'billing@caresync.health',
    hours: '24-hour ticket SLA',
  },
];

export default function ContactPage() {
  const { user } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [category, setCategory] = useState('Booking');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedTicket, setSubmittedTicket] = useState(null);
  const [myTickets, setMyTickets] = useState([]);

  useEffect(() => {
    if (user) {
      setName((prev) => prev || user.name || '');
      setEmail((prev) => prev || user.email || '');
      setPhone((prev) => prev || user.phone || '');
      apiFetch('/api/tickets/mine')
        .then((res) => setMyTickets(res.tickets || []))
        .catch(() => {});
    }
  }, [user]);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await apiFetch('/api/tickets', {
        method: 'POST',
        body: { name, email, phone, category, subject, message },
      });
      setSubmittedTicket(res.ticket);
      if (user && res.ticket) {
        setMyTickets((prev) => [res.ticket, ...prev]);
      }
      setSubject('');
      setMessage('');
      toast.success(res.message || 'Support ticket submitted');
    } catch (err) {
      toast.error(err.message || 'Could not submit ticket');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-3xl space-y-3">
        <Badge variant="secondary">24/7 CareSync Support</Badge>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Contact &amp; Support Center
        </h1>
        <p className="text-base text-muted-foreground">
          Submit a tracked support ticket, call our clinical coordination hotlines, or locate our
          flagship Dhanmondi clinic hub.
        </p>
      </div>

      {/* Emergency Banner */}
      <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-red-300 bg-red-50 p-5 text-red-900 dark:border-red-900 dark:bg-red-950/60 dark:text-red-100 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <AlertCircle className="mt-0.5 h-6 w-6 shrink-0 text-red-600 dark:text-red-400" />
          <div>
            <h2 className="font-bold">Medical Emergency Line: 999 (National) / +880 1700-999111</h2>
            <p className="text-sm opacity-90">
              For chest pain, severe shortness of breath, trauma, or acute stroke symptoms, do not
              wait for an online slot—call <strong>999</strong> or visit the nearest ER immediately.
            </p>
          </div>
        </div>
        <Button variant="destructive" asChild className="shrink-0">
          <a href="tel:999">
            <PhoneCall className="h-4 w-4" />
            Call 999
          </a>
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Support Ticket Form */}
        <div className="space-y-6 lg:col-span-7">
          <Card>
            <CardHeader>
              <CardTitle>Submit a Support Ticket</CardTitle>
              <CardDescription>
                Every inquiry receives a unique tracking reference (`CS-TKT-...`) stored in our
                support desk.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              {submittedTicket && (
                <div className="flex items-start gap-3 rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-100">
                  <TicketCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                  <div>
                    <p className="font-semibold">
                      Ticket Logged: {submittedTicket.ticketRef}
                    </p>
                    <p className="mt-0.5 text-xs opacity-90">
                      Status: {submittedTicket.status} &middot; Category: {submittedTicket.category}
                    </p>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="tkt-name">Full Name</Label>
                    <Input
                      id="tkt-name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="tkt-email">Email Address</Label>
                    <Input
                      id="tkt-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="tkt-phone">Phone (Optional)</Label>
                    <Input
                      id="tkt-phone"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+88017..."
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="tkt-cat">Category</Label>
                    <select
                      id="tkt-cat"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="flex h-10 w-full rounded-lg border border-input bg-card px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {['Booking', 'Payment', 'Technical', 'Feedback', 'Other'].map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="tkt-subject">Subject</Label>
                  <Input
                    id="tkt-subject"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Briefly describe your request"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="tkt-message">Message</Label>
                  <Textarea
                    id="tkt-message"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Include any booking reference or transaction ID if relevant..."
                    required
                  />
                </div>

                <Button type="submit" disabled={submitting}>
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Submitting Ticket...
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      Submit Support Ticket
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>

          {user && myTickets.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Your Recent Support Tickets</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {myTickets.slice(0, 5).map((t) => (
                  <div
                    key={t._id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border p-3 text-sm"
                  >
                    <div>
                      <p className="font-semibold">
                        <span className="font-mono text-xs text-primary">{t.ticketRef}</span> &middot;{' '}
                        {t.subject}
                      </p>
                      <p className="text-xs text-muted-foreground">{t.category}</p>
                    </div>
                    <Badge variant={t.status === 'Resolved' ? 'success' : 'warning'}>
                      {t.status}
                    </Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Hotlines & Interactive Map */}
        <div className="space-y-6 lg:col-span-5">
          <Card>
            <CardHeader>
              <CardTitle>CareSync Hotlines</CardTitle>
              <CardDescription>Direct clinical and technical assistance lines.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {HOTLINES.map((h) => (
                <div key={h.label} className="rounded-xl border border-border bg-muted/40 p-3.5">
                  <p className="text-xs font-medium text-muted-foreground">{h.label}</p>
                  <p className="mt-1 flex items-center gap-2 text-sm font-bold text-foreground">
                    {h.number.includes('@') ? (
                      <Mail className="h-4 w-4 text-primary" />
                    ) : (
                      <Phone className="h-4 w-4 text-primary" />
                    )}
                    {h.number}
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Clock className="h-3.5 w-3.5" />
                    {h.hours}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="overflow-hidden">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <MapPin className="h-5 w-5 text-primary" />
                Flagship Clinic Hub
              </CardTitle>
              <CardDescription>
                House 42, Satmasjid Road, Dhanmondi, Dhaka 1209, Bangladesh
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div className="aspect-video w-full border-t border-border">
                <iframe
                  title="CareSync Flagship Clinic Dhanmondi Map"
                  src="https://www.openstreetmap.org/export/embed.html?bbox=90.368%2C23.738%2C90.382%2C23.750&layer=mapnik&marker=23.744%2C90.375"
                  className="h-full w-full border-0"
                  loading="lazy"
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
