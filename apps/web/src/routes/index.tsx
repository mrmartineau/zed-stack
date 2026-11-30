import { Code } from '@mrmartineau/zui/react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { useSession } from '@/components/auth-provider'
import { ROUTE_APP_HOME, ROUTE_SIGNIN, ROUTE_SIGNUP } from '@/constants'

export const Route = createFileRoute('/')({
  component: App,
})

function App() {
  return (
    <div>
      <header className="homeHeader">
        <p>
          Edit <Code>src/routes/index.tsx</Code> and save to reload.
        </p>
        <AuthLinks />
      </header>
    </div>
  )
}

function AuthLinks() {
  const session = useSession()

  // Render nothing until the session loads, so signed-in people never see "Login".
  if (session === undefined) return null
  if (session)
    return (
      <Link to={ROUTE_APP_HOME} className="zui-link">
        App
      </Link>
    )

  return (
    <>
      <Link to={ROUTE_SIGNIN} className="zui-link">
        Login
      </Link>
      <Link to={ROUTE_SIGNUP} className="zui-link">
        Sign Up
      </Link>
    </>
  )
}
