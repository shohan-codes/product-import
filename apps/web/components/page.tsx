import type { ReactNode } from "react"
import { cn } from "@workspace/react/lib/utils"

type ClassNameProps = { className?: string }

type PageHeaderProps = React.PropsWithChildren<
  ClassNameProps & {
    title?: ReactNode
    description?: ReactNode
    actions?: ReactNode
  }
>

function PageRoot({
  children,
  className,
}: React.PropsWithChildren<ClassNameProps>) {
  return <div className={cn("space-y-6", className)}>{children}</div>
}

function PageHeader({
  title,
  description,
  actions,
  children,
  className,
}: PageHeaderProps) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-start justify-between gap-4",
        className,
      )}
    >
      {(title || description) && (
        <PageHeading>
          {title && <PageTitle>{title}</PageTitle>}
          {description && <PageDescription>{description}</PageDescription>}
        </PageHeading>
      )}
      {children}
      {actions && <PageActions>{actions}</PageActions>}
    </div>
  )
}

function PageHeading({
  children,
  className,
}: React.PropsWithChildren<ClassNameProps>) {
  return <div className={className}>{children}</div>
}

function PageTitle({
  children,
  className,
}: React.PropsWithChildren<ClassNameProps>) {
  return <h1 className={cn("text-2xl font-semibold", className)}>{children}</h1>
}

function PageDescription({
  children,
  className,
}: React.PropsWithChildren<ClassNameProps>) {
  return (
    <p className={cn("mt-1 text-sm text-muted-foreground", className)}>
      {children}
    </p>
  )
}

function PageActions({
  children,
  className,
}: React.PropsWithChildren<ClassNameProps>) {
  return <div className={cn("flex flex-wrap gap-2", className)}>{children}</div>
}

function PageSection({
  children,
  className,
}: React.PropsWithChildren<ClassNameProps>) {
  return <section className={cn("space-y-3", className)}>{children}</section>
}

export const Page = Object.assign(PageRoot, {
  Header: PageHeader,
  Heading: PageHeading,
  Title: PageTitle,
  Description: PageDescription,
  Actions: PageActions,
  Section: PageSection,
})
