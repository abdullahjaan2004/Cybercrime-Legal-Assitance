import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth.jsx'
import { Field, FormPage, SubmitButton } from '../components/Form.jsx'

const ROLES = [
  { value: 'victim', label: 'I need help', note: 'Report a cybercrime' },
  { value: 'lawyer', label: 'I am a lawyer', note: 'Offer legal advice' },
]

export default function Register() {
  const { register } = useAuth()
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [busy, setBusy] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    const form = Object.fromEntries(new FormData(event.currentTarget))
    setBusy(true)
    setError('')
    setFieldErrors({})
    try {
      await register(form)
    } catch (err) {
      if (err.status === 400) {
        setFieldErrors(err.fields)
        setError('Please fix the details marked below.')
      } else {
        setError(err.message)
      }
      setBusy(false)
    }
  }

  return (
    <FormPage
      title="Create an account"
      error={error}
      onSubmit={handleSubmit}
      footer={<>Already registered? <Link to="/login" className="font-medium text-teal-800 underline">Log in</Link></>}
    >
      <fieldset>
        <legend className="font-medium">Account type</legend>
        <div className="mt-1.5 grid grid-cols-2 gap-3">
          {ROLES.map((role, index) => (
            <label
              key={role.value}
              className="cursor-pointer rounded-md border border-stone-400 bg-white p-3 has-checked:border-teal-800 has-checked:bg-teal-50 has-focus-visible:outline-2 has-focus-visible:outline-teal-700"
            >
              <input type="radio" name="role" value={role.value} defaultChecked={index === 0} className="mr-2 accent-teal-800" />
              <span className="font-medium">{role.label}</span>
              <span className="mt-1 block text-sm text-stone-600">{role.note}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <Field label="Full name" name="name" autoComplete="name" maxLength={150} errors={fieldErrors} />
      <Field label="Email" name="email" type="email" autoComplete="email" errors={fieldErrors} />
      <Field
        label="Password"
        name="password"
        type="password"
        autoComplete="new-password"
        minLength={8}
        hint="At least 8 characters. Avoid common passwords."
        errors={fieldErrors}
      />
      <SubmitButton busy={busy}>Create account</SubmitButton>
    </FormPage>
  )
}
