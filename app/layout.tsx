import type { Metadata } from "next"
import "../styles/globals.css"
import AppShell from "@/components/AppShell"

export const metadata: Metadata = {
  title: "AthenaX",
  description: "Australian Grand Prix event companion",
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
