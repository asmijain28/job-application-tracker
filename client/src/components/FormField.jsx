/** A labelled input with its validation error underneath. */
export default function FormField({ label, name, error, as = 'input', children, ...inputProps }) {
  const Input = as;
  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      <Input
        id={name}
        name={name}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${name}-error` : undefined}
        {...inputProps}
      >
        {children}
      </Input>
      {error && (
        <p className="field-error" id={`${name}-error`}>
          {error}
        </p>
      )}
    </div>
  );
}
