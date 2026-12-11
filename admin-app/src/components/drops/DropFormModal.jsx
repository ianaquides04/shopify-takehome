import { useRef, useState } from 'react';
import Modal from '../common/Modal.jsx';
import Button from '../common/Button.jsx';
import { Field } from '../common/Controls.jsx';
import Icon from '../common/Icon.jsx';
import { StatusSticker } from '../common/Badges.jsx';
import { DROP_STATUSES, STATUS_META } from '../../lib/constants.js';
import { formatDateTime, fromLocalInput, toLocalInput } from '../../lib/format.js';
import { useData } from '../../hooks/useData.js';
import { useToast } from '../../hooks/useToast.js';
import { navigate } from '../../lib/router.js';
import { DESC_MAX, NAME_MAX, validateDrop } from '../../lib/validation.js';

const ORDER = ['name', 'description', 'status', 'startAt', 'endAt'];

export default function DropFormModal({ drop, onClose }) {
  const { drops, createDrop, updateDrop } = useData();
  const toast = useToast();
  const editing = Boolean(drop);

  const [values, setValues] = useState(() => ({
    name: drop?.name ?? '',
    description: drop?.description ?? '',
    status: drop?.status ?? 'draft',
    startAt: toLocalInput(drop?.startAt),
    endAt: toLocalInput(drop?.endAt),
  }));
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const form = useRef(null);

  const errors = validateDrop(values, drops, drop?.id);
  const visible = (field) => (submitted || touched[field] ? errors[field] : undefined);
  const set = (field, value) => setValues((v) => ({ ...v, [field]: value }));
  const blur = (field) => setTouched((t) => ({ ...t, [field]: true }));
  const errorCount = Object.keys(errors).length;

  const aria = (field) => ({
    'aria-invalid': visible(field) ? true : undefined,
    'aria-describedby': visible(field) ? `drop-${field}-error` : `drop-${field}-hint`,
  });

  const onSubmit = async (event) => {
    event.preventDefault();

    setSubmitted(true);

    if (errorCount) {
      const firstBad = ORDER.find((f) => errors[f]);
      form.current?.querySelector(`[name="${firstBad}"]`)?.focus();
      return;
    }

    const payload = {
      name: values.name.trim(),
      description: values.description.trim(),
      status: values.status,
      startAt: fromLocalInput(values.startAt),
      endAt: fromLocalInput(values.endAt),
    };

    try {
      setSaving(true);

      if (editing) {
        await updateDrop(drop.id, payload);
        toast.success(`“${payload.name}” updated.`);
      } else {
        const created = await createDrop(payload);

        toast.success(`“${created.name}” created.`, {
          action: {
            label: 'View drop',
            onClick: () => navigate(`/drops/${created.id}`),
          },
        });
      }

      onClose();
    } catch (error) {
      console.error('Failed to save drop:', error);
      toast.error(error.message || 'Unable to save drop. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open
      size="lg"
      onClose={onClose}
      title={editing ? 'Edit drop' : 'New drop'}
      description={editing ? `Last updated ${formatDateTime(drop.updatedAt)}.` : 'Plan the story first. Products can be assigned after it’s created.'}
      footer={
        <>
          <p className="modal__note muted">
            <Icon name="info" size={14} /> Preview mode: this lives in your browser session only.
          </p>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="accent"
            type="submit"
            form="drop-form"
            disabled={saving}
          >
            {saving ? 'Saving...' : editing ? 'Save changes' : 'Create drop'}
          </Button>
        </>
      }
    >
      <form id="drop-form" ref={form} onSubmit={onSubmit} noValidate className="form">
        {submitted && errorCount > 0 && (
          <p className="form__summary" role="alert">
            <Icon name="alert" size={16} />
            {errorCount === 1 ? 'One field needs attention.' : `${errorCount} fields need attention.`}
          </p>
        )}

        <Field label="Name" htmlFor="drop-name" error={visible('name')} counter={`${values.name.length}/${NAME_MAX}`}>
          <input
            id="drop-name"
            name="name"
            className="input"
            value={values.name}
            placeholder="Cryptid Season"
            data-autofocus
            onChange={(e) => set('name', e.target.value)}
            onBlur={() => blur('name')}
            {...aria('name')}
          />
        </Field>

        <Field
          label="Description"
          htmlFor="drop-description"
          error={visible('description')}
          hint="What’s in it and why it matters. Optional."
          counter={`${values.description.length}/${DESC_MAX}`}
        >
          <textarea
            id="drop-description"
            name="description"
            className="textarea"
            rows={3}
            value={values.description}
            onChange={(e) => set('description', e.target.value)}
            onBlur={() => blur('description')}
            {...aria('description')}
          />
        </Field>

        <fieldset className="fieldset">
          <legend className="field__label">Status</legend>
          <div className="status-pick" id="drop-status-hint">
            {DROP_STATUSES.map((status) => (
              <label key={status} className={`status-pick__opt ${values.status === status ? 'is-on' : ''}`}>
                <input
                  type="radio"
                  name="status"
                  value={status}
                  checked={values.status === status}
                  onChange={() => set('status', status)}
                />
                <StatusSticker status={status} />
                <span className="status-pick__hint">{STATUS_META[status].hint}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="form__grid">
          <Field label="Starts" htmlFor="drop-startAt" error={visible('startAt')} hint="Your local time.">
            <input
              id="drop-startAt"
              name="startAt"
              type="datetime-local"
              className="input"
              value={values.startAt}
              onChange={(e) => set('startAt', e.target.value)}
              onBlur={() => blur('startAt')}
              {...aria('startAt')}
            />
          </Field>
          <Field label="Ends" htmlFor="drop-endAt" error={visible('endAt')} hint="Leave empty for an open-ended drop.">
            <input
              id="drop-endAt"
              name="endAt"
              type="datetime-local"
              className="input"
              value={values.endAt}
              onChange={(e) => set('endAt', e.target.value)}
              onBlur={() => blur('endAt')}
              {...aria('endAt')}
            />
          </Field>
        </div>
      </form>
    </Modal>
  );
}
