export interface CommunityMessage {
  id: string
  counterparty: string
  counterpartyInitial: string
  lastMessage: string
  time: string
  unread: number
  exchangeId?: string
}

export interface CommunityFavourite {
  id: string
  title: string
  tag: string
  tagColor: 'blue' | 'default'
  provider: string
  meta: string
  href: string
}

export const messages: CommunityMessage[] = [
  {
    id: 'cm1',
    counterparty: 'مشكاة للثقافة',
    counterpartyInitial: 'م',
    lastMessage: 'أهلًا رنا، الورشة اتأكدت وهنبعتلك اللينك قبلها بيوم',
    time: 'من ٣ ساعات',
    unread: 1,
    exchangeId: 'exc-020',
  },
  {
    id: 'cm2',
    counterparty: 'نادية كمال',
    counterpartyInitial: 'ن',
    lastMessage: 'اتفقنا على المراجعة اللغوية، هبعتلك النص النهارده',
    time: 'إمبارح',
    unread: 0,
    exchangeId: 'exc-021',
  },
]

export const favourites: CommunityFavourite[] = [
  {
    id: 'cf1',
    title: 'ورشة تصوير بالموبايل للمبتدئين',
    tag: 'خلي خالص',
    tagColor: 'blue',
    provider: 'استوديو الورشة',
    meta: '١٤ أكتوبر · ١٢ مقعد فاضي',
    href: '#',
  },
  {
    id: 'cf2',
    title: 'محتاجين مترجم فوري عربي-إنجليزي',
    tag: 'ألقيش عندك؟',
    tagColor: 'default',
    provider: 'دار نون للنشر',
    meta: '١٢٠ شهمهم',
    href: '#',
  },
]
