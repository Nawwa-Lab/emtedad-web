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
