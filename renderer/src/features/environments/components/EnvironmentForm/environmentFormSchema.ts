import { z } from 'zod'

import { isEnvironmentType, type EnvironmentType } from '../../types/environmentType'

export const environmentFormSchema = z.object({
  name: z.string().trim().min(1, 'Enter an environment name.'),
  label: z.string().trim(),
  type: z.custom<EnvironmentType>(isEnvironmentType, 'Choose an environment type.'),
  variables: z
    .array(
      z.object({
        name: z
          .string()
          .trim()
          .refine((name) => /^[A-Za-z_][A-Za-z0-9_]*$/.test(name), {
            error: (issue) =>
              issue.input === ''
                ? 'Enter a variable name.'
                : 'Use letters, numbers, and underscores. Start with a letter or underscore.'
          }),
        value: z.string()
      })
    )
    .superRefine((variables, context) => {
      const names = new Set<string>()

      variables.forEach(({ name }, index) => {
        if (!name) return

        if (names.has(name)) {
          context.addIssue({
            code: 'custom',
            path: [index, 'name'],
            message: 'A variable with this name already exists.'
          })
        }

        names.add(name)
      })
    })
})

export type EnvironmentDraft = z.infer<typeof environmentFormSchema>
