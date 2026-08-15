import type { Metadata } from "next"
import { QueryProvider } from "@workspace/react/components/custom/query-provider"
import { ThemeProvider } from "@workspace/react/components/custom/theme-provider"
import { AppShell } from "@/components/app-shell"
import "@workspace/react/globals.css"

export const metadata: Metadata = {
  title: "Product Import",
  description: "Background product CSV import with live progress",
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-dvh bg-background text-foreground antialiased">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <QueryProvider
            config={{
              defaultOptions: {
                queries: {
                  staleTime: 15_000,
                  retry: 1,
                  refetchOnWindowFocus: false,
                },
                mutations: { retry: 0 },
              },
            }}
          >
            <AppShell>{children}</AppShell>
          </QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
