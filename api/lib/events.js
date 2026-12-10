export const TRANSACTION_OPTIONS = { maxWait: 10000, timeout: 15000 }

export async function lockEvent(tx, id) {
  await tx.$queryRaw`SELECT "id" FROM "events" WHERE "id" = ${id} FOR UPDATE`
}

export function toRegistrationSummary(event) {
  if (!event.form?.enabled) return null

  const registered = event._count?.registrations ?? 0
  let status = 'open'
  if (new Date(event.date).getTime() <= Date.now()) status = 'closed'
  else if (registered >= event.form.capacity) status = 'full'

  return {
    membersOnly: event.form.membersOnly,
    capacity: event.form.capacity,
    registered,
    status,
  }
}
