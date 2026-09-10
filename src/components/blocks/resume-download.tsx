"use client"

import { Button } from "@/components/ui/button"

export function ResumeDownload() {
  return (
    <div className="resume-actions flex flex-wrap gap-3">
      <Button nativeButton={false} render={<a href="/api/resume" download />}>
        Download resume (.txt)
      </Button>
      <Button variant="outline" onClick={() => window.print()}>Print / Save PDF</Button>
    </div>
  )
}
