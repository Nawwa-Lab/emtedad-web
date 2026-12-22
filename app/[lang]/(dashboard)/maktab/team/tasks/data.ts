export type TaskStatus = 'assigned' | 'pending' | 'in_progress' | 'done'

export interface TaskAction {
  label: string
  variant: 'ghost' | 'danger'
}

export interface TaskItem {
  id: string
  title: string
  status: TaskStatus
  statusLabel: string
  relatedOffer?: string
  relatedOrg?: string
  relatedValue?: string
  assigneeName: string
  assigneeInitial: string
  deadline: string
  extraFacts?: { label: string; value: string }[]
  awaitingApproval?: boolean
  awaitingNote?: string
  actions: TaskAction[]
}

export const tasks: TaskItem[] = [
  {
    id: 't1',
    title: 'تنسيق تبادل: مونتاج فيديو تعريفي',
    status: 'done',
    statusLabel: 'حصل — بانتظار اعتمادك',
    relatedOffer: 'مونتاج فيديو تعريفي',
    relatedOrg: 'صوت وصورة',
    relatedValue: '٤٥ شهمهم',
    assigneeName: 'سارة عبد الله',
    assigneeInitial: 'س',
    deadline: '٣٠ أغسطس',
    awaitingApproval: true,
    awaitingNote: 'سارة علّمت التكليف مكتملًا. الاعتماد بيحوّل الشهمهم ويقفل التبادل.',
    actions: [
      { label: 'شوفي التسليمات', variant: 'ghost' },
      { label: 'المحادثة', variant: 'ghost' },
    ],
  },
  {
    id: 't2',
    title: 'استكمال تبادل جارٍ: تصميم هوية بصرية',
    status: 'in_progress',
    statusLabel: 'بيحصل',
    relatedOffer: 'تصميم هوية بصرية',
    relatedOrg: 'حلقة',
    relatedValue: '٥٥ شهمهم',
    assigneeName: 'عمر السيد',
    assigneeInitial: 'ع',
    deadline: '٣٠ أغسطس',
    extraFacts: [{ label: 'توزيع الساعات', value: '٦ من ١٠ ساعات' }],
    actions: [
      { label: 'المحادثة', variant: 'ghost' },
      { label: 'التسليمات', variant: 'ghost' },
      { label: 'غيّر العضو المكلَّف', variant: 'ghost' },
    ],
  },
  {
    id: 't3',
    title: 'الإشراف على مورد: كاميرا سينمائية',
    status: 'pending',
    statusLabel: 'بانتظار تأكيد العضو',
    relatedOffer: 'إعارة كاميرا سينمائية',
    relatedOrg: 'صوت وصورة',
    relatedValue: 'تأمين ١٬٠٠٠ جنيه',
    assigneeName: 'طارق منير',
    assigneeInitial: 'ط',
    deadline: '٢٥ أغسطس — الإرجاع',
    actions: [
      { label: 'ابعتي تذكير', variant: 'ghost' },
      { label: 'كلِّف حد تاني', variant: 'ghost' },
      { label: 'ألغِ التكليف', variant: 'danger' },
    ],
  },
  {
    id: 't4',
    title: 'تنسيق تبادل: مراجعة عقود وتراخيص',
    status: 'assigned',
    statusLabel: 'مُكلَّف',
    relatedOffer: 'مراجعة عقود وتراخيص الفعاليات',
    relatedOrg: 'حلقة',
    relatedValue: '٦٠ شهمهم',
    assigneeName: 'سلمى فؤاد',
    assigneeInitial: 'س',
    deadline: '٧ سبتمبر',
    actions: [
      { label: 'المحادثة', variant: 'ghost' },
      { label: 'عدّلي التكليف', variant: 'ghost' },
      { label: 'ألغِ التكليف', variant: 'danger' },
    ],
  },
]
