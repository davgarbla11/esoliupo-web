export type FieldType =
  | 'short_text'
  | 'long_text'
  | 'number'
  | 'date'
  | 'single_choice'
  | 'multiple_choice'
  | 'dropdown'

export type FormField = {
  id: string
  type: FieldType
  label: string
  help: string
  required: boolean
  options: string[]
}

export type EventFormConfig = {
  enabled: boolean
  membersOnly: boolean
  capacity: number
  fields: FormField[]
}

export type RegistrationSummary = {
  membersOnly: boolean
  capacity: number
  registered: number
  status: 'open' | 'full' | 'closed'
}

export type EsoliupoEvent = {
  id: string
  title: string
  description: string
  place: string
  date: string
  content: string
  coverImageUrl: string | null
  published: boolean
  notifiedAt: string | null
  createdAt: string
  updatedAt: string
  registration: RegistrationSummary | null
}

export type ManagedEvent = EsoliupoEvent & {
  formLocked: boolean
  registrationCount: number
  form: EventFormConfig | null
}

export type FormAnswer = string | number | string[]

export type EventRegistrationEntry = {
  id: string
  name: string
  email: string
  hasAccount: boolean
  answers: Record<string, FormAnswer>
  createdAt: string
}
