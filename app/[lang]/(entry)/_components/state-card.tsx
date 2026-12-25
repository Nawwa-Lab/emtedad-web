import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'

export function StateCard({
  title,
  description,
  action,
}: {
  title: string
  description: string
  action?: React.ReactNode
}) {
  return (
    <div className="relative w-[min(470px,94vw)]" aria-live="polite">
      <Card>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        {action ? <CardFooter>{action}</CardFooter> : null}
      </Card>
    </div>
  )
}
