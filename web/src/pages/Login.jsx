import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth.jsx'
import { Field, FormPage, SubmitButton } from '../components/Form.jsx'

export default function Login() {
  const { login } = useAuth()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setBusy(true)
    setError('')
    try {
      await login(form.get('email'), form.get('password'))
    } catch (err) {
      setError(err.status === 401 ? 'Email or password is incorrect.' : err.message)
      setBusy(false)
    }
  }

  return (
    <FormPage
      title="Log in"
      error={error}
      onSubmit={handleSubmit}
      footer={<>New here? <Link to="/register" className="font-medium text-teal-800 underline">Create an account</Link></>}
    >
      <Field label="Email" name="email" type="email" autoComplete="email" />
      <Field label="Password" name="password" type="password" autoComplete="current-password" />
      <SubmitButton busy={busy}>Log in</SubmitButton>
    </FormPage>
  )
}
