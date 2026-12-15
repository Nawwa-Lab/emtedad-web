export type ActivityDetail = {
  id: string
  category: string
  seatsLeft: string
  title: string
  description: string
  facts: {
    seats: string
    date: string
    time: string
    place: string
    deadline: string
  }
  program: string[]
  audience: string[]
  formula: string
  price: string
  provider: {
    profileHref: string
    nameKey: 'sawt' | 'halaqa'
  }
  ratingCount: string
  allowance: {
    remaining: string
    total: string
    price: string
    over: string
    usedPercent: number
  }
}

const activities: ActivityDetail[] = [
  {
    id: 'g1',
    category: 'ورشة',
    seatsLeft: '٦',
    title: 'ورشة بودكاست للمبتدئين',
    description:
      'يومان في التسجيل والمونتاج الأساسي. بنبدأ من الفكرة والسكريبت، وبننتهي بمقطع مسجَّل ومعمول له مكساج في الاستوديو. مش محتاج خبرة سابقة ولا معدات — كل حاجة موجودة في المكان.',
    facts: {
      seats: '١٢ — فاضل ٦',
      date: '١٢ و١٣ سبتمبر',
      time: '٥ — ٩ مساءً',
      place: 'استوديو صوت وصورة — وسط البلد',
      deadline: '٩ سبتمبر',
    },
    program: [
      'اليوم الأول: الفكرة والسكريبت وأساسيات الصوت',
      'اليوم التاني: التسجيل والمونتاج والنشر على المنصات',
      'التسليم: مقطع بصوتك جاهز للنشر + ملف المشروع',
    ],
    audience: [
      'مبتدئين مالهمش خبرة سابقة في التسجيل',
      'العاملين في المؤسسات الثقافية اللي عايزين يوثّقوا شغلهم صوتيًّا',
    ],
    formula:
      '(ساعات المقدِّمين × سعر الساعة) ÷ عدد المقاعد = (١٢ ساعة × ٤٥ شهمهم) ÷ ١٢ مقعدًا = ٤٥ شهمهم للمقعد.',
    price: '٤٥',
    provider: {
      profileHref: '/organization/123',
      nameKey: 'sawt',
    },
    ratingCount: '٤٨',
    allowance: {
      remaining: '١٠',
      total: '٢٥',
      price: '٤٥',
      over: '٣٥',
      usedPercent: 40,
    },
  },
  {
    id: 'g7',
    category: 'ورشة',
    seatsLeft: '٤',
    title: 'ورشة تصوير بالموبايل — يوم واحد',
    description:
      'يوم واحد بنتعلم فيه أساسيات التصوير بالموبايل: الإضاءة والتكوين وتحرير الصور. هتخرج بصور جاهزة للنشر ومجموعة صور شخصية.',
    facts: {
      seats: '١٦ — فاضل ٤',
      date: '٢٠ سبتمبر',
      time: '١١ ص — ٤ م',
      place: 'عند حلقة',
      deadline: '١٧ سبتمبر',
    },
    program: [
      'الصبح: أساسيات الإضاءة والتكوين',
      'بعد الضهر: تطبيق عملي وتحرير الصور',
      'التسليم: مجموعة صور جاهزة للنشر',
    ],
    audience: ['مبتدئين في التصوير', 'أي حد عايز يطلع صور أحسن من موبايله'],
    formula:
      '(ساعات المقدِّمين × سعر الساعة) ÷ عدد المقاعد = (٥ ساعات × ٤٨ شهمهم) ÷ ١٦ مقعدًا = ١٥ شهمهم للمقعد.',
    price: '١٥',
    provider: {
      profileHref: '/organization/456',
      nameKey: 'halaqa',
    },
    ratingCount: '٣٢',
    allowance: {
      remaining: '٢٥',
      total: '٢٥',
      price: '١٥',
      over: '٠',
      usedPercent: 0,
    },
  },
]

export function findActivity(id: string) {
  return activities.find((activity) => activity.id === id) ?? activities[0]
}

// Registration confirmation
export type AdvanceMonth = {
  id: 'september' | 'october' | 'november'
  used: number
  total: number
  percent: number
  tone: 'used' | 'default'
}

export type AdvanceConfirmation = {
  kind: 'advance'
  price: number
  monthlyAllowance: number
  remainingThisMonth: number
  over: number
  novemberRemaining: number
  months: AdvanceMonth[]
}

export type WithinBudgetConfirmation = {
  kind: 'within'
  price: number
  monthlyAllowance: number
  remainingThisMonth: number
  remainingAfter: number
  meterPercent: number
}

export type RegistrationConfirmation = AdvanceConfirmation | WithinBudgetConfirmation

const registrations: Record<string, RegistrationConfirmation> = {
  g1: {
    kind: 'advance',
    price: 45,
    monthlyAllowance: 25,
    remainingThisMonth: 10,
    over: 35,
    novemberRemaining: 15,
    months: [
      { id: 'september', used: 10, total: 10, percent: 100, tone: 'used' },
      { id: 'october', used: 25, total: 25, percent: 100, tone: 'used' },
      { id: 'november', used: 10, total: 25, percent: 40, tone: 'default' },
    ],
  },
  g7: {
    kind: 'within',
    price: 15,
    monthlyAllowance: 25,
    remainingThisMonth: 25,
    remainingAfter: 10,
    meterPercent: 40,
  },
}

export function findRegistration(activityId: string): RegistrationConfirmation {
  return registrations[activityId] ?? registrations.g1
}

// Offer create
export type OfferTypeId = 'workshop' | 'course' | 'program' | 'event' | 'service' | 'resource'

export type OfferKind = 'act' | 'svc' | 'res'

export type OfferType = {
  id: OfferTypeId
  kind: OfferKind
}

export const offerTypes: OfferType[] = [
  { id: 'workshop', kind: 'act' },
  { id: 'course', kind: 'act' },
  { id: 'program', kind: 'act' },
  { id: 'event', kind: 'act' },
  { id: 'service', kind: 'svc' },
  { id: 'resource', kind: 'res' },
]

export const rateOptions = [1, 2, 3, 4, 5] as const

export const monthlyCap = {
  used: 260,
  total: 400,
  percent: 65,
}

// Post create
export type DurationUnit = 'hours' | 'days' | 'sessions'

export const durationUnits: DurationUnit[] = ['hours', 'days', 'sessions']

export type ParticipantWhenKey =
  | 'whenRegisteredFourDaysF'
  | 'whenRegisteredThreeDaysM'
  | 'whenRegisteredTwoDaysM'
  | 'whenRegisteredYesterdayF'
  | 'whenRegisteredTodayM'
  | 'whenRegisteredTodayF'
  | 'whenCancelledThreeDaysAgo'

export type ParticipantTagKey =
  'registeredTagF' | 'registeredTagM' | 'waitTagShort' | 'cancelledTag'

export type ParticipantRosterRow = {
  id: string
  initial: string
  name: string
  whenKey: ParticipantWhenKey
  tagKey: ParticipantTagKey
  secondTagKey?: 'waitTagLong'
  attended?: boolean
}

export const participantsStats = {
  registered: 6,
  total: 12,
  seatsLeft: 6,
  waitlist: 2,
}

export const participantsRoster: ParticipantRosterRow[] = [
  {
    id: 'p1',
    initial: 'ن',
    name: 'نادية كمال',
    whenKey: 'whenRegisteredFourDaysF',
    tagKey: 'registeredTagF',
    attended: true,
  },
  {
    id: 'p2',
    initial: 'ك',
    name: 'كمال درويش',
    whenKey: 'whenRegisteredThreeDaysM',
    tagKey: 'registeredTagM',
    attended: true,
  },
  {
    id: 'p3',
    initial: 'ي',
    name: 'يوسف حلمي',
    whenKey: 'whenRegisteredTwoDaysM',
    tagKey: 'registeredTagM',
    attended: false,
  },
  {
    id: 'p4',
    initial: 'ه',
    name: 'هالة رمزي',
    whenKey: 'whenRegisteredYesterdayF',
    tagKey: 'registeredTagF',
    attended: false,
  },
  {
    id: 'p5',
    initial: 'د',
    name: 'دينا فؤاد',
    whenKey: 'whenRegisteredYesterdayF',
    tagKey: 'registeredTagF',
    attended: false,
  },
  {
    id: 'p6',
    initial: 'م',
    name: 'مروان صبحي',
    whenKey: 'whenRegisteredTodayM',
    tagKey: 'registeredTagM',
    attended: false,
  },
  {
    id: 'p7',
    initial: 'س',
    name: 'سناء عز',
    whenKey: 'whenRegisteredTodayF',
    tagKey: 'waitTagShort',
    secondTagKey: 'waitTagLong',
  },
  {
    id: 'p8',
    initial: 'ر',
    name: 'رانيا مجدي',
    whenKey: 'whenRegisteredTodayF',
    tagKey: 'waitTagShort',
    secondTagKey: 'waitTagLong',
  },
  {
    id: 'p9',
    initial: 'ط',
    name: 'طارق سليم',
    whenKey: 'whenCancelledThreeDaysAgo',
    tagKey: 'cancelledTag',
    secondTagKey: 'waitTagLong',
  },
]
