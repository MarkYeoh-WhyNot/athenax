import type { Metadata } from "next"
import "../styles/globals.css"
import AppShell from "@/components/AppShell"

export const metadata: Metadata = {
  title: "AGPC Companion App",
  description:
    "Fan and organiser companion for the Australian Grand Prix at Albert Park — personalised content, live navigation, and event-control insights.",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  )
}
