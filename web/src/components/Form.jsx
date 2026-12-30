// Small form parts shared by the login and register pages.

export function FormPage({ title, error, onSubmit, children, footer }) {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-10">
      <p className="text-sm font-medium text-teal-800">Cybercrime Legal Assistance &amp; Evidence</p>
      <h1 className="mt-1 text-3xl font-semibold">{title}</h1>
      <form onSubmit={onSubmit} className="mt-8 space-y-5">
        {error && (
          <p role="alert" className="rounded-md bg-red-50 px-4 py-3 text-red-800">{error}</p>
        )}
        {children}
      </form>
      <p className="mt-6 text-stone-600">{footer}</p>
    </main>
  )
}

export function Field({ label, name, errors, hint, ...input }) {
  const message = errors?.[name]?.[0]
  return (
    <div>
      <label htmlFor={name} className="block font-medium">{label}</label>
      <input
        id={name}
        name={name}
        required
        aria-invalid={Boolean(message)}
        aria-describedby={message || hint ? `${name}-note` : undefined}
        className="mt-1.5 block w-full rounded-md border border-stone-400 bg-white px-3 py-2.5 focus:outline-2 focus:outline-teal-700 aria-invalid:border-red-700"
        {...input}
      />
      {(message || hint) && (
        <p id={`${name}-note`} className={`mt-1.5 text-sm ${message ? 'text-red-800' : 'text-stone-600'}`}>
          {message || hint}
        </p>
      )}
    </div>
  )
}

export function SubmitButton({ busy, children }) {
  return (
    <button
      disabled={busy}
      className="w-full rounded-md bg-teal-800 px-4 py-3 font-medium text-white hover:bg-teal-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:opacity-60"
    >
      {busy ? 'Please wait…' : children}
    </button>
  )
}
