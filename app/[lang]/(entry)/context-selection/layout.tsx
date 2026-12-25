import { getDictionary } from '@/i18n/dictionary/get-dictionary'
import type { Metadata } from 'next'

export const generateMetadata = async (): Promise<Metadata> => {
  const dict = await getDictionary()

  return {
    title: dict.contextSelection.metaTitle,
    description: dict.contextSelection.metaDescription,
  }
}

export default function ContextSelectionLayout({ children }: { children: React.ReactNode }) {
  return children
}
