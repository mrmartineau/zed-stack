import { createFileRoute } from '@tanstack/react-router'
import { ForgotPasswordForm } from '@/components/forgot-password-form'

export const Route = createFileRoute('/_public/forgot-password')({
  component: ForgotPassword,
})

function ForgotPassword() {
  return (
    <div className="authPage">
      <div className="authPage-inner">
        <ForgotPasswordForm />
      </div>
    </div>
  )
}
