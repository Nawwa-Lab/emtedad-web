import { buttonVariants } from '@/components/ui/button'
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Link } from '@/i18n/navigation'
import { getTranslations } from 'next-intl/server'
import { LoginForm } from './login-form'

export default async function LoginPage() {
  const t = await getTranslations('login')
  const linkClassName = buttonVariants({ variant: 'link', effect: 'flat', className: 'underline' })

  return (
    <div className="relative w-[min(470px,94vw)]">
      <Card>
        <CardHeader>
          <CardTitle>{t('title')}</CardTitle>
          <CardDescription>{t('description')}</CardDescription>
        </CardHeader>
        <LoginForm>
          <Link href="/forget-password" className={linkClassName}>
            {t('forgotPassword')}
          </Link>
        </LoginForm>
      </Card>
      <div className="flex flex-col items-center justify-center mt-5.5">
        <p className="font-semibold text-[14.5px]/[1.9] text-soft text-center font-body">
          {t('invitation')}
        </p>
        <Link href="/" className={linkClassName}>
          {t('learnMore')}
        </Link>
      </div>
    </div>
  )
}
