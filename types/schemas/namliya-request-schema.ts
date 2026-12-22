import { z } from 'zod'

export function createNamliyaRequestSchema(err: {
  durationRequired: string
  alternativeDateOrder: string
}) {
  return z
    .object({
      unit: z.enum(['hours', 'days']),
      duration: z.string().trim().min(1, err.durationRequired),
      preferredDate: z.string().optional(),
      alternativeDate: z.string().optional(),
      notes: z.string().optional(),
    })
    .superRefine((values, context) => {
      if (
        values.preferredDate &&
        values.alternativeDate &&
        values.alternativeDate < values.preferredDate
      ) {
        context.addIssue({
          code: 'custom',
          path: ['alternativeDate'],
          message: err.alternativeDateOrder,
        })
      }
    })
}

export type NamliyaRequestFormValues = z.infer<ReturnType<typeof createNamliyaRequestSchema>>
