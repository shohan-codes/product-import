import type { FormErrors } from "./form-errors"

type ExampleForm = {
    name: string
    profile?: {
        email: string
    }
    invitations: Array<{
        email: string
        role: string
    }>
}

declare const errors: FormErrors<ExampleForm>

if (errors.profile && typeof errors.profile === "object") {
    errors.profile.email
    // @ts-expect-error invalid nested fields must fail typecheck
    errors.profile.emali
}

if (Array.isArray(errors.invitations)) {
    const first = errors.invitations[0]
    if (first && typeof first === "object") {
        first.email
        first.role
        // @ts-expect-error invalid array item fields must fail typecheck
        first.missing
    }
}
