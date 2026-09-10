import { ArrowRightIcon, CalendarIcon } from "lucide-react"

import { CalendlyInlineEmbed } from "@/components/blocks/calendly-inline-embed"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { parseMeetingEmbed } from "@/lib/meeting-embed"
import { cn } from "@/lib/utils"

export function MeetingBookingCard({ embedCode, className }: { embedCode: string; className?: string }) {
  if (!parseMeetingEmbed(embedCode)) return null

  return (
    <Card className={cn("relative border-border/80", className)}>
      <div
        className="hero-grid pointer-events-none absolute inset-0 opacity-[0.22] [mask-image:radial-gradient(ellipse_at_top_left,black,transparent_70%)]"
        aria-hidden
      />
      <div className="hero-glow pointer-events-none absolute -top-20 -right-16 size-64 rounded-full blur-2xl" aria-hidden />
      <CardContent className="relative flex flex-col items-center gap-6 p-8 text-center sm:flex-row sm:items-center sm:justify-between sm:gap-8 sm:p-10 sm:text-left">
        <div className="flex flex-col items-center gap-3 sm:items-start">
          <span className="inline-flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary ring-1 ring-primary/20">
            <CalendarIcon className="size-6" aria-hidden />
          </span>
          <div className="space-y-1.5">
            <p className="font-heading text-2xl font-semibold tracking-tight">Book a meeting with me</p>
            <p className="max-w-sm text-sm text-muted-foreground leading-relaxed">
              Pick a time that works for you — the scheduler opens right here, no need to leave the page.
            </p>
          </div>
        </div>
        <Sheet>
          <SheetTrigger
            render={
              <Button
                size="lg"
                className="group relative shrink-0 touch-manipulation gap-2 overflow-hidden transition-transform active:scale-[0.96]"
              />
            }
          >
            <span
              aria-hidden
              className="pointer-events-none absolute inset-y-0 -left-16 w-16 -skew-x-12 bg-white/30 transition-transform duration-1000 ease-in-out group-hover:translate-x-[300px]"
            />
            Book a meeting
            <ArrowRightIcon className="size-4" aria-hidden />
          </SheetTrigger>
          <SheetContent side="center" className="w-[min(calc(100vw-2rem),760px)] max-h-[min(90dvh,820px)] gap-0 p-0">
            <SheetHeader className="border-b border-border/60 p-4">
              <SheetTitle>Book a meeting</SheetTitle>
            </SheetHeader>
            <div className="min-h-0 flex-1 overflow-auto">
              <CalendlyInlineEmbed embedCode={embedCode} className="min-h-[640px]" />
            </div>
          </SheetContent>
        </Sheet>
      </CardContent>
    </Card>
  )
}
