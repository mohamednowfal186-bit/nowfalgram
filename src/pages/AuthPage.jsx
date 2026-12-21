import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import toast from 'react-hot-toast'
import { supabase } from '../lib/supabase'

export default function AuthPage() {
  const [mode, setMode] = useState('login')
  const [busy, setBusy] = useState(false)
  const [form, setForm] = useState({ email: '', password: '', username: '', fullName: '' })
  const update = (event) => setForm((value) => ({ ...value, [event.target.name]: event.target.value }))

  const submit = async (event) => {
    event.preventDefault()
    setBusy(true)
    try {
      if (mode === 'reset') {
        const { error } = await supabase.auth.resetPasswordForEmail(form.email, { redirectTo: `${location.origin}/settings` })
        if (error) throw error
        toast.success('Password reset instructions are on their way.')
      } else if (mode === 'signup') {
        const { error } = await supabase.auth.signUp({
          email: form.email,
          password: form.password,
          options: { data: { username: form.username.trim().toLowerCase(), full_name: form.fullName.trim() } },
        })
        if (error) throw error
        toast.success('Account created! Check your email to confirm your address.')
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: form.email, password: form.password })
        if (error) throw error
      }
    } catch (error) { toast.error(error.message || 'Something went wrong.') }
    finally { setBusy(false) }
  }

  return (
    <main className="auth-page">
      <div className="auth-showcase"><div className="auth-showcase-content"><Link to="/" className="brand"><img className="brand-mark" src="/insta%20fevicon.png" alt="" /><span className="brand-word">Nowfalgram</span></Link><h1>Your people.<br /><span>Your moments.</span></h1><p>Life's better when you're in the picture.</p><div className="showcase-orbit"><div className="orbit-image orbit-one" /><div className="orbit-image orbit-two" /><div className="orbit-image orbit-three" /><div className="orbit-center">n.</div></div><span className="showcase-caption">A little corner of the internet, just for you.</span></div></div>
      <section className="auth-panel"><div className="auth-form-wrap">
        {mode !== 'login' && <button className="back-button" onClick={() => setMode('login')}><ArrowLeft size={17} /> Back to sign in</button>}
        <div className="auth-logo-mobile"><img className="brand-mark" src="/insta%20fevicon.png" alt="" /><span className="brand-word">Nowfalgram</span></div>
        <h2>{mode === 'signup' ? 'Create your account' : mode === 'reset' ? 'Reset your password' : 'Welcome back'}</h2>
        <p className="auth-subtitle">{mode === 'signup' ? 'Start sharing the moments that matter.' : mode === 'reset' ? 'We’ll send you a link to get back in.' : 'Good to see you again.'}</p>
        <form className="auth-form" onSubmit={submit}>
          {mode === 'signup' && <><label>Full name<input required name="fullName" autoComplete="name" placeholder="Your name" value={form.fullName} onChange={update} /></label><label>Username<input required name="username" autoComplete="username" minLength={3} maxLength={30} pattern="[A-Za-z0-9._]+" placeholder="your.username" value={form.username} onChange={update} /></label></>}
          <label>Email address<input required type="email" name="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={update} /></label>
          {mode !== 'reset' && <label>Password<input required type="password" name="password" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} minLength={6} placeholder="At least 6 characters" value={form.password} onChange={update} /></label>}
          {mode === 'login' && <button type="button" className="forgot-link" onClick={() => setMode('reset')}>Forgot password?</button>}
          <button className="primary-button auth-submit" type="submit" disabled={busy}>{busy ? 'Please wait…' : mode === 'signup' ? <>Create account <ArrowRight size={17} /></> : mode === 'reset' ? 'Send reset link' : <>Sign in <ArrowRight size={17} /></>}</button>
        </form>
        <div className="auth-switch">{mode === 'signup' ? <>Already have an account? <button onClick={() => setMode('login')}>Sign in</button></> : mode === 'login' ? <>New to Nowfalgram? <button onClick={() => setMode('signup')}>Create an account</button></> : null}</div>
        <div className="auth-privacy">By continuing, you agree to keep this a kind little corner of the internet.</div>
      </div></section>
    </main>
  )
}
