export const workerBalances = {
  personal: 68,
  monthly: 25,
  remaining: 19,
  monthlySpent: 6,
  reserved: 12,
  operationsCount: 4,
  draftsCount: 2,
}

export type WorkerMessage = {
  id: string
  initial: string
  sender: string
  preview: string
  unread: number
  time: string
}

export const workerMessages: WorkerMessage[] = [
  {
    id: 'wm1',
    initial: 'س',
    sender: 'استوديو الورشة',
    preview: 'تمام، هبعتلك الملفات النهاردة بالليل بعد ما أخلص المراجعة',
    unread: 3,
    time: 'من ساعة',
  },
  {
    id: 'wm2',
    initial: 'ب',
    sender: 'بيت الحكاية',
    preview: 'الجلسة التانية اتأجلت للخميس، ينفع من ناحيتك؟',
    unread: 0,
    time: 'إمبارح',
  },
  {
    id: 'wm3',
    initial: 'ر',
    sender: 'رنا فتحي',
    preview: 'شكرًا على الورشة، كانت مفيدة جدًا للفريق عندنا',
    unread: 0,
    time: '٣ أكتوبر',
  },
]

export type WorkerNotification = {
  id: string
  icon: 'target' | 'hand' | 'plant' | 'wave'
  title: string
  body: string
  time: string
}

export const workerNotifications: WorkerNotification[] = [
  {
    id: 'wn1',
    icon: 'target',
    title: 'المدير اعتمد تسليمك',
    body: '«ورشة تصوير وثائقي — الجلسة التالتة» اتحوّلت لحالة حصل، والشهمهم اتحوّلت للمؤسسة.',
    time: 'من ساعتين',
  },
  {
    id: 'wn2',
    icon: 'hand',
    title: 'تكليف جديد من المدير',
    body: 'اتكلّفت بتنفيذ «تصميم هوية مهرجان الحكي» — راجع التفاصيل في عمليات.',
    time: 'إمبارح',
  },
  {
    id: 'wn3',
    icon: 'plant',
    title: 'وصلك ٤ شهمهم على خلي خالص',
    body: 'نصيبك من تبادل مؤسستك الأخير — ٤ شهمهم كسبتها المؤسسة من شغلك.',
    time: '٣ أكتوبر',
  },
  {
    id: 'wn4',
    icon: 'wave',
    title: 'مسودة اترفضت',
    body: 'المدير رفض «ورشة مونتاج للمبتدئين» وكتب سبب — تقدر تعدّلها وتبعتها تاني.',
    time: '٢ أكتوبر',
  },
]

export const workerReviews = {
  seals: [
    { label: 'رضا المتلقّين عن شغلي', value: 'عامر', icon: 'plant' as const },
    { label: 'رضا المقدّمين عن تعاملي', value: 'كريم', icon: 'star' as const },
  ],
  items: [
    {
      id: 'wr1',
      org: 'بيت الحكاية',
      text: '«نادية جهّزت الجلسات بورقة مكتوبة وبعتتها قبلها بأسبوع. أهم مكسب إن فريقنا بقى يصوّر بنفسه.»',
      date: '١٢ سبتمبر',
    },
    {
      id: 'wr2',
      org: 'مروان صبحي',
      text: '«التواصل كان سهل والمواعيد اتحترمت. اللي هيشتغل معاها يعرف إنها بتحب التفاصيل تتكتب.»',
      date: '٢٨ أغسطس',
    },
  ],
}

export type WorkerFavourite = {
  id: string
  title: string
  tag: string
  tagColor: 'blue' | 'default'
  org: string
  meta: string
}

export const workerFavourites: WorkerFavourite[] = [
  {
    id: 'wf1',
    title: 'ورشة مونتاج صوتي — ٤ جلسات',
    tag: 'خدمة بشرية',
    tagColor: 'blue',
    org: 'مركز صوت المدينة',
    meta: '٣٢٠ شهمهم',
  },
  {
    id: 'wf2',
    title: 'قاعة بروفات — ٦٠ متر',
    tag: 'مورد',
    tagColor: 'default',
    org: 'بيت الحكاية',
    meta: '٩٠ شهمهم / أسبوع',
  },
]
