export const MEAL_SLOTS = [
  { id: 'breakfast', label: 'Śniadanie', short: 'Śniadanie' },
  { id: 'lunch', label: 'Obiad', short: 'Obiad' },
  { id: 'dinner', label: 'Kolacja', short: 'Kolacja' },
  { id: 'snack', label: 'Przekąska', short: 'Przekąska' },
]

export function slotLabel(slotId) {
  return MEAL_SLOTS.find((slot) => slot.id === slotId)?.label ?? slotId
}
