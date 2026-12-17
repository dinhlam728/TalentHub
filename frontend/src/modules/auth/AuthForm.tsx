import { zodResolver } from '@hookform/resolvers/zod'
import { Alert, Button, Form } from 'react-bootstrap'
import { useForm } from 'react-hook-form'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { authErrorMessage, login, register as registerAccount } from './authApi'
import type { Credentials } from './authApi'
import { useSession } from './session'

const email = z.string().trim().min(1, 'Enter your email.').max(254).pipe(z.email('Enter a valid email.'))
const loginSchema = z.object({
  email,
  password: z.string().max(128).refine((value) => value.trim().length > 0, 'Enter your password.'),
})
const registrationSchema = z.object({
  email,
  password: z.string()
    .min(15, 'Use at least 15 characters.')
    .max(128)
    .refine((value) => value.trim().length > 0, 'Password cannot be only spaces.'),
})

export function AuthForm({ mode }: { mode: 'login' | 'register' }) {
  const isRegistration = mode === 'register'
  const navigate = useNavigate()
  const location = useLocation()
  const registrationEmail = !isRegistration && typeof location.state?.registeredEmail === 'string'
    ? location.state.registeredEmail
    : ''
  const setAccessToken = useSession((state) => state.setAccessToken)
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<Credentials>({
    resolver: zodResolver(isRegistration ? registrationSchema : loginSchema),
    defaultValues: { email: registrationEmail, password: '' },
  })
  const submit = handleSubmit(async (credentials) => {
    try {
      if (isRegistration) {
        const account = await registerAccount(credentials)
        navigate('/login', { replace: true, state: { registeredEmail: account.email } })
      } else {
        setAccessToken(await login(credentials))
      }
    } catch (error) {
      setError('root.server', { message: authErrorMessage(error) })
    }
  })

  return (
    <section className="auth-card" aria-labelledby="auth-heading">
      <h1 id="auth-heading">{isRegistration ? 'Create a candidate account' : 'Sign in'}</h1>
      <p className="auth-intro">
        {isRegistration ? 'Use your email to register for TalentHub.' : 'Sign in to your TalentHub account.'}
      </p>
      {registrationEmail && !errors.root?.server && (
        <Alert variant="success">Account created. Sign in to continue.</Alert>
      )}
      {errors.root?.server && <Alert variant="danger">{errors.root.server.message}</Alert>}
      <Form noValidate onSubmit={submit}>
        <Form.Group className="mb-3" controlId="email">
          <Form.Label>Email address</Form.Label>
          <Form.Control type="email" autoComplete="username" maxLength={254} isInvalid={!!errors.email}
            aria-invalid={!!errors.email} aria-describedby={errors.email ? 'email-error' : undefined}
            {...register('email')} />
          <Form.Control.Feedback id="email-error" type="invalid">{errors.email?.message}</Form.Control.Feedback>
        </Form.Group>
        <Form.Group className="mb-4" controlId="password">
          <Form.Label>Password</Form.Label>
          <Form.Control type="password" autoComplete={isRegistration ? 'new-password' : 'current-password'}
            maxLength={128} isInvalid={!!errors.password} aria-invalid={!!errors.password}
            aria-describedby={errors.password ? 'password-error' : isRegistration ? 'password-hint' : undefined}
            {...register('password')} />
          <Form.Control.Feedback id="password-error" type="invalid">{errors.password?.message}</Form.Control.Feedback>
          {isRegistration && !errors.password && <Form.Text id="password-hint">15 to 128 characters.</Form.Text>}
        </Form.Group>
        <Button className="w-100 auth-submit" type="submit" disabled={isSubmitting}>
          {isSubmitting ? (isRegistration ? 'Creating account…' : 'Signing in…')
            : (isRegistration ? 'Create account' : 'Sign in')}
        </Button>
      </Form>
      <p className="auth-alternative">
        {isRegistration ? 'Already have an account? ' : 'New to TalentHub? '}
        <Link to={isRegistration ? '/login' : '/register'}>{isRegistration ? 'Sign in' : 'Create an account'}</Link>
      </p>
    </section>
  )
}
