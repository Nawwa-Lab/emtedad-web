export interface NetworkStat {
  label: string
  value: string
  note: string
  lead?: boolean
}

export const networkStats: NetworkStat[] = [
  {
    label: 'ساعة · خدمات بشرية',
    value: '٤٬٨٠٠',
    note: 'مجموع الساعات المتبادلة في نملية وخلي خالص',
  },
  {
    label: 'شهمهم · خدمات بشرية',
    value: '١٢٠٬٠٠٠',
    note: 'القيمة المتبادلة مقابل الساعات دي',
    lead: true,
  },
  { label: 'ساعة · موارد عينية', value: '١٬٦٠٠', note: 'ساعات استخدام المعدات والمساحات' },
  {
    label: 'شهمهم · موارد عينية',
    value: '٦٤٬٠٠٠',
    note: 'القيمة المتبادلة مقابل الساعات دي',
    lead: true,
  },
]

export const impactAverages = [
  { label: 'متوسط الساعة — خدمات بشرية', value: '٢٥', unit: 'شهمهم / ساعة' },
  { label: 'متوسط الساعة — موارد عينية', value: '٤٠', unit: 'شهمهم / ساعة' },
]

export const budgetStats: NetworkStat[] = [
  {
    label: 'رصيد الفريق المتاح',
    value: '٨٬٤٠٠',
    note: 'بيتصرف على نملية وخلي خالص زي أي عضو',
    lead: true,
  },
  { label: 'المخصص السنوي', value: '١٢٬٠٠٠', note: 'صرفنا ٣٬٦٠٠ لحد دلوقتي' },
  { label: 'رموز حكيمة للفريق', value: '٤٬٦٢٠', note: '١٠٪ من إجمالي ٤٦٬٢٠٠ رمز' },
  { label: 'مجمّع المكافآت', value: '٣٦٬٨٠٠', note: '٢٠٪ من حجم التبادل السنوي' },
]

export interface SupportTicket {
  id: string
  title: string
  reporter: string
  time: string
  status: string
  priorityHi?: boolean
  priorityLabel: string
}

export interface FeedbackItem {
  id: string
  title: string
  reporter: string
  time: string
  priorityLabel: string
}

export interface MessageRow {
  id: string
  name: string
  initial: string
  lastMessage: string
  time: string
  unread?: number
}

export const supportTickets: SupportTicket[] = [
  {
    id: 'st1',
    title: 'ما بيعرفش يرفع ملفات في التسليمات',
    reporter: 'بيت الحكاية',
    time: 'من ساعة',
    status: 'مفتوح',
    priorityHi: true,
    priorityLabel: '!',
  },
  {
    id: 'st2',
    title: 'إشعارات حكيمة ما بتوصلش على الإيميل',
    reporter: 'كريم عبد اللطيف',
    time: 'إمبارح',
    status: 'تحت المراجعة',
    priorityLabel: '٢',
  },
  {
    id: 'st3',
    title: 'الرصيد المتبقي بيظهر غلط بعد الإلغاء',
    reporter: 'مركز صوت المدينة',
    time: '٣ أكتوبر',
    status: 'اتحل',
    priorityLabel: '٣',
  },
]

export const feedbackItems: FeedbackItem[] = [
  {
    id: 'fb1',
    title: '«ياريت نعرف نحفظ مسودة طلب ونكمّلها بعدين»',
    reporter: 'دار نون للنشر',
    time: 'من ٣ ساعات',
    priorityLabel: '١',
  },
  {
    id: 'fb2',
    title: '«عتبة الـ ٥٪ عالية على المؤسسات الصغيرة»',
    reporter: 'فرقة الليلة الكبيرة',
    time: 'إمبارح',
    priorityLabel: '٢',
  },
  {
    id: 'fb3',
    title: '«شبيك لبيك محتاجة تصنيفات أوضح»',
    reporter: 'رنا فتحي',
    time: '٢ أكتوبر',
    priorityLabel: '٣',
  },
]

export const networkMessages: MessageRow[] = [
  {
    id: 'nm1',
    name: 'بيت الحكاية',
    initial: 'ب',
    lastMessage: 'ممكن نتكلم عن استضافة لقاء الشبكة الشهر الجاي؟',
    time: 'من ساعتين',
    unread: 2,
  },
  {
    id: 'nm2',
    name: 'مركز صوت المدينة',
    initial: 'ص',
    lastMessage: 'بعتنا الأوراق المطلوبة للعضوية على الإيميل',
    time: 'إمبارح',
  },
]
