import {
  Button,
  Card,
  CardBody,
  CardDescription,
  CardHeader,
  CardTitle,
  Field,
  FieldError,
  FieldGroup,
  Input,
  Label,
} from '@mrmartineau/zui/react'
import { Link } from '@tanstack/react-router'
import { type FormEvent, useState } from 'react'
import { ROUTE_SIGNIN, ROUTE_UPDATE_PASSWORD } from '@/constants'
import { authClient } from '@/lib/auth/client'
import type { FormStatus } from '@/lib/form-status'

type Status = FormStatus | { kind: 'sent' }

/** Form that sends a password reset email. */
export function ForgotPasswordForm() {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<Status>({ kind: 'idle' })

  const handleForgotPassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setStatus({ kind: 'saving' })

    const { error } = await authClient.requestPasswordReset({
      email,
      redirectTo: `${window.location.origin}${ROUTE_UPDATE_PASSWORD}`,
    })

    if (error) {
      setStatus({
        kind: 'error',
        message: error.message ?? 'Could not send reset email',
      })
      return
    }

    setStatus({ kind: 'sent' })
  }

  if (status.kind === 'sent') {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Check Your Email</CardTitle>
          <CardDescription>Password reset instructions sent</CardDescription>
        </CardHeader>
        <CardBody>
          <p>
            If you registered using your email and password, you will receive a password reset
            email.
          </p>
        </CardBody>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Reset Your Password</CardTitle>
        <CardDescription>
          Type in your email and we&apos;ll send you a link to reset your password
        </CardDescription>
      </CardHeader>
      <CardBody>
        <form onSubmit={handleForgotPassword}>
          <FieldGroup>
            <Field>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                autoComplete="email"
                type="email"
                placeholder="m@example.com"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </Field>
            {status.kind === 'error' && <FieldError>{status.message}</FieldError>}
            <Button type="submit" disabled={status.kind === 'saving'}>
              {status.kind === 'saving' ? 'Sending...' : 'Send reset email'}
            </Button>
            <p className="authPage-note">
              Already have an account?{' '}
              <Link to={ROUTE_SIGNIN} className="zui-link">
                Login
              </Link>
            </p>
          </FieldGroup>
        </form>
      </CardBody>
    </Card>
  )
}
