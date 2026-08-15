"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  RiFileList3Line,
  RiHistoryLine,
  RiMoonLine,
  RiSunLine,
} from "@remixicon/react"
import { Button } from "@workspace/react/components/shadcn/button"
import { useTheme } from "next-themes"
import { Container } from "./container"

const nav = [
  { href: "/products", label: "Products", icon: RiFileList3Line },
  { href: "/imports", label: "Import history", icon: RiHistoryLine },
]

export function AppShell({ children }: React.PropsWithChildren) {
  return (
    <div className="min-h-dvh bg-muted/30">
      <AppHeader />
      <Container className="py-8">{children}</Container>
    </div>
  )
}

function AppHeader() {
  const pathname = usePathname()
  const { resolvedTheme, setTheme } = useTheme()

  return (
    <header className="border-b bg-background">
      <Container className="flex items-center justify-between gap-6 py-3">
        <div className="flex items-center gap-6">
          <Link href="/products" className="font-semibold">
            Product Import
          </Link>
          <nav className="flex gap-1">
            {nav.map(({ href, label, icon: Icon }) => (
              <Button
                key={href}
                asChild
                variant={pathname.startsWith(href) ? "secondary" : "ghost"}
              >
                <Link href={href}>
                  <Icon />
                  {label}
                </Link>
              </Button>
            ))}
          </nav>
        </div>
        <Button
          aria-label="Toggle theme"
          size="icon"
          variant="ghost"
          onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
        >
          <RiSunLine className="dark:hidden" />
          <RiMoonLine className="hidden dark:block" />
        </Button>
      </Container>
    </header>
  )
}
