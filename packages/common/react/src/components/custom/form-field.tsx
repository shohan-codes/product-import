import type { ComponentProps, ReactNode } from "react"

import { Input } from "../shadcn/input"
import { Textarea } from "../shadcn/textarea"
import { cn } from "../../lib/utils"

export type FormFieldProps = {
    label: string
    htmlFor?: string
    description?: string
    error?: string
    required?: boolean
    children: ReactNode
    className?: string
    descriptionId?: string
    errorId?: string
}

export function FormField({
    label,
    htmlFor,
    description,
    error,
    required,
    children,
    className,
    descriptionId,
    errorId,
}: FormFieldProps) {
    return (
        <div className={cn("space-y-2", className)}>
            <label
                htmlFor={htmlFor}
                className="block text-sm font-medium text-foreground"
            >
                {label}
                {required ? (
                    <span className="ms-1 text-destructive">*</span>
                ) : null}
            </label>
            {children}
            {description ? (
                <p
                    id={descriptionId}
                    className="text-xs leading-5 text-muted-foreground"
                >
                    {description}
                </p>
            ) : null}
            {error ? (
                <p
                    id={errorId}
                    role="alert"
                    className="text-xs leading-5 text-destructive"
                >
                    {error}
                </p>
            ) : null}
        </div>
    )
}

export type InputFieldProps = Omit<FormFieldProps, "children" | "htmlFor"> &
    ComponentProps<typeof Input> & {
        inputClassName?: string
    }

export function InputField({
    label,
    description,
    error,
    required,
    className,
    inputClassName,
    id,
    ...inputProps
}: InputFieldProps) {
    const descriptionId = description && id ? `${id}-description` : undefined
    const errorId = error && id ? `${id}-error` : undefined
    const describedBy = [
        inputProps["aria-describedby"],
        descriptionId,
        errorId,
    ]
        .filter(Boolean)
        .join(" ") || undefined

    return (
        <FormField
            label={label}
            htmlFor={id}
            description={description}
            error={error}
            required={required}
            className={className}
            descriptionId={descriptionId}
            errorId={errorId}
        >
            <Input
                {...inputProps}
                id={id}
                className={cn("h-10 rounded-xl", inputClassName)}
                required={required}
                aria-invalid={error ? true : inputProps["aria-invalid"]}
                aria-describedby={describedBy}
            />
        </FormField>
    )
}

export type TextareaFieldProps = Omit<
    FormFieldProps,
    "children" | "htmlFor"
> &
    ComponentProps<typeof Textarea> & {
        textareaClassName?: string
    }

export function TextareaField({
    label,
    description,
    error,
    required,
    className,
    textareaClassName,
    id,
    ...textareaProps
}: TextareaFieldProps) {
    const descriptionId = description && id ? `${id}-description` : undefined
    const errorId = error && id ? `${id}-error` : undefined
    const describedBy = [
        textareaProps["aria-describedby"],
        descriptionId,
        errorId,
    ]
        .filter(Boolean)
        .join(" ") || undefined

    return (
        <FormField
            label={label}
            htmlFor={id}
            description={description}
            error={error}
            required={required}
            className={className}
            descriptionId={descriptionId}
            errorId={errorId}
        >
            <Textarea
                {...textareaProps}
                id={id}
                className={textareaClassName}
                required={required}
                aria-invalid={error ? true : textareaProps["aria-invalid"]}
                aria-describedby={describedBy}
            />
        </FormField>
    )
}
