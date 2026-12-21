import { Compass, RefreshCw, TriangleAlert } from 'lucide-react'
import { useEffect } from 'react'
import { isRouteErrorResponse, useRouteError } from 'react-router'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Message } from '@/components/ui/Feedback'
import { useTitle } from '@/hooks/useTitle'
import { hideSplash } from './splash'

export function NotFound() {
  useTitle('Page not found')
  return (
    <Message level="h1" icon={Compass} title="Page not found" message="This address does not exist, or the page was removed." action={<ButtonLink to="/">Go to Home</ButtonLink>} />
  )
}

/** The error boundary of every route. After a new release, old page files are gone: reloading fixes that. */
export function RouteError() {
  const error = useRouteError()
  useEffect(hideSplash, [])
  if (isRouteErrorResponse(error) && error.status === 404) return <NotFound />
  return (
    <Message
      level="h1"
      role="alert"
      tone="text-danger"
      icon={TriangleAlert}
      title="Something went wrong"
      message="This page could not be shown. Please reload it. If this keeps happening, contact support."
      action={
        <Button icon={RefreshCw} onClick={() => location.reload()}>
          Reload page
        </Button>
      }
    />
  )
}
