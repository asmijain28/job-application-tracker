import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { applicationsApi } from '../api/applications.js';
import { STATUSES } from '../constants.js';
import FormField from '../components/FormField.jsx';
import Alert from '../components/Alert.jsx';
import Spinner from '../components/Spinner.jsx';
import { getErrorMessage, getFieldErrors } from '../utils/getErrorMessage.js';
import { toInputDate } from '../utils/formatDate.js';

const EMPTY_FORM = {
  company: '',
  role: '',
  status: 'Applied',
  location: '',
  jobUrl: '',
  appliedDate: toInputDate(),
  notes: '',
};

/** One page for both "add" (/applications/new) and "edit" (/applications/:id/edit). */
export default function ApplicationFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);

  // When editing, load the existing application into the form.
  useEffect(() => {
    if (!isEdit) return;
    applicationsApi
      .get(id)
      .then((app) =>
        setForm({
          company: app.company,
          role: app.role,
          status: app.status,
          location: app.location || '',
          jobUrl: app.jobUrl || '',
          appliedDate: toInputDate(app.appliedDate),
          notes: app.notes || '',
        })
      )
      .catch((err) => setMessage(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  // Update the field, and clear its error as soon as the user edits it.
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    if (errors[name]) setErrors({ ...errors, [name]: undefined });
  };

  // Quick checks in the browser for instant feedback. The API still validates everything.
  function validate() {
    const found = {};
    if (!form.company.trim()) found.company = 'Company is required';
    if (!form.role.trim()) found.role = 'Role is required';
    if (form.jobUrl && !/^https?:\/\//i.test(form.jobUrl)) found.jobUrl = 'Link must start with http:// or https://';
    return found;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage('');
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    try {
      if (isEdit) await applicationsApi.update(id, form);
      else await applicationsApi.create(form);
      navigate('/');
    } catch (err) {
      setErrors(getFieldErrors(err));
      setMessage(getErrorMessage(err));
      setSubmitting(false);
    }
  }

  if (loading) return <Spinner label="Loading application…" />;

  return (
    <main className="container narrow">
      <Link to="/" className="back-link">
        ← Back to applications
      </Link>
      <form className="card" onSubmit={handleSubmit} noValidate>
        <h1>{isEdit ? 'Edit application' : 'Add application'}</h1>
        <Alert message={message} />
        <div className="grid-2">
          <FormField label="Company *" name="company" value={form.company} onChange={handleChange}
            error={errors.company} maxLength={100} />
          <FormField label="Role *" name="role" value={form.role} onChange={handleChange}
            error={errors.role} maxLength={100} />
          <FormField label="Status" name="status" as="select" value={form.status} onChange={handleChange}
            error={errors.status}>
            {STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </FormField>
          <FormField label="Date applied" name="appliedDate" type="date" value={form.appliedDate}
            onChange={handleChange} error={errors.appliedDate} />
          <FormField label="Location" name="location" value={form.location} onChange={handleChange}
            error={errors.location} placeholder="e.g. Bengaluru / Remote" maxLength={100} />
          <FormField label="Job post link" name="jobUrl" type="url" value={form.jobUrl} onChange={handleChange}
            error={errors.jobUrl} placeholder="https://…" maxLength={500} />
        </div>
        <FormField label="Notes" name="notes" as="textarea" rows={4} value={form.notes} onChange={handleChange}
          error={errors.notes} placeholder="Interview dates, contacts, salary…" maxLength={1000} />
        <div className="form-actions">
          <Link to="/" className="btn btn-ghost">Cancel</Link>
          <button className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Saving…' : isEdit ? 'Save changes' : 'Add application'}
          </button>
        </div>
      </form>
    </main>
  );
}
