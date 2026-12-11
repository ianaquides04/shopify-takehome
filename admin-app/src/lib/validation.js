export const NAME_MAX = 80;
export const DESC_MAX = 280;

export function validateDrop(values, drops, editingId) {
  const errors = {};
  const name = values.name.trim();
  const now = Date.now();
  const start = values.startAt ? new Date(values.startAt).getTime() : null;
  const end = values.endAt ? new Date(values.endAt).getTime() : null;

  if (!name) errors.name = 'Give the drop a name.';
  else if (name.length < 3) errors.name = 'Use at least 3 characters.';
  else if (name.length > NAME_MAX) errors.name = `Keep it under ${NAME_MAX} characters.`;
  else if (drops.some((d) => d.id !== editingId && d.name.trim().toLowerCase() === name.toLowerCase())) {
    errors.name = 'Another drop already uses this name.';
  }

  if (values.description.length > DESC_MAX) errors.description = `Keep it under ${DESC_MAX} characters.`;

  if (start != null && Number.isNaN(start)) errors.startAt = 'Enter a valid date and time.';
  if (end != null && Number.isNaN(end)) errors.endAt = 'Enter a valid date and time.';

  if (!errors.startAt && !errors.endAt) {
    if (start != null && end != null && end <= start) errors.endAt = 'The end must be after the start.';

    if (values.status === 'scheduled') {
      if (start == null) errors.startAt = 'A scheduled drop needs a start date.';
      else if (start <= now) errors.startAt = 'Pick a start in the future, or set the status to Active.';
    }
    if (values.status === 'active') {
      if (start == null) errors.startAt = 'An active drop needs a start date.';
      else if (start > now) errors.startAt = 'This start is in the future. Choose Scheduled instead.';
      if (end != null && end <= now && !errors.endAt) errors.endAt = 'This drop already ended. Choose Completed instead.';
    }
    if (values.status === 'completed' && end != null && end > now) {
      errors.endAt = 'A completed drop can’t end in the future.';
    }
  }
  return errors;
}
