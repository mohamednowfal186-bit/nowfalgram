import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Camera, Check, Moon, Shield, Sun } from 'lucide-react'
import toast from 'react-hot-toast'
import Avatar from '../components/Avatar'
import { useAuth } from '../context/useAuth'
import { useTheme } from '../context/useTheme'
import { supabase } from '../lib/supabase'
import { updateProfile, uploadImage } from '../services/data'

export default function SettingsPage() {
  const { user, profile, setProfile } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const fileRef = useRef(null)
  const [busy, setBusy] = useState(false)
  const [form, setForm] = useState({
    username: profile?.username || '',
    full_name: profile?.full_name || '',
    bio: profile?.bio || '',
    website: profile?.website || '',
    is_private: profile?.is_private || false,
  })
  // oxlint-disable-next-line react/set-state-in-effect
  useEffect(() => {
    if (!profile) return
    // oxlint-disable-next-line react/set-state-in-effect
    setForm({ username: profile.username || '', full_name: profile.full_name || '', bio: profile.bio || '', website: profile.website || '', is_private: profile.is_private || false })
  }, [profile])
  const set = (event) => setForm((value) => ({ ...value, [event.target.name]: event.target.type === 'checkbox' ? event.target.checked : event.target.value }))

  const save = async (event) => {
    event.preventDefault()
    setBusy(true)
    try {
      const updated = await updateProfile(user.id, { ...form, username: form.username.trim().toLowerCase(), full_name: form.full_name.trim(), website: form.website.trim() || null })
      setProfile(updated)
      toast.success('Your profile is up to date.')
    } catch (error) { toast.error(error.message || 'Could not update your profile.') }
    finally { setBusy(false) }
  }

  const savePrivacy = async () => {
    setBusy(true)
    try { setProfile(await updateProfile(user.id, { is_private: form.is_private })); toast.success('Privacy settings saved.') }
    catch (error) { toast.error(error.message || 'Could not update privacy settings.') }
    finally { setBusy(false) }
  }

  const changeAvatar = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    setBusy(true)
    try {
      const updated = await updateProfile(user.id, { avatar_url: await uploadImage(file, `${user.id}/avatars`) })
      setProfile(updated)
      toast.success('Profile photo updated.')
    } catch (error) { toast.error(error.message || 'Could not upload your photo.') }
    finally { setBusy(false); event.target.value = '' }
  }

  const changePassword = async (event) => {
    event.preventDefault()
    const formElement = event.currentTarget
    const formData = new FormData(formElement)
    const password = formData.get('password')
    if (password !== formData.get('confirm')) return toast.error('The passwords do not match.')
    setBusy(true)
    const { error } = await supabase.auth.updateUser({ password: String(password) })
    if (error) toast.error(error.message)
    else { toast.success('Password changed successfully.'); formElement.reset() }
    setBusy(false)
  }

  return (
    <div className="page-container settings-page">
      <header className="page-heading"><span className="eyebrow">MAKE IT YOURS</span><h1>Settings</h1><p>Your profile, just the way you like it.</p></header>
      <div className="settings-layout">
        <nav className="settings-nav"><a className="selected" href="#edit-profile">Edit profile</a><a href="#privacy">Privacy</a><a href="#password">Password</a><a href="#appearance">Appearance</a></nav>
        <div className="settings-content">
          <form id="edit-profile" className="settings-card" onSubmit={save}>
            <h2>Edit profile</h2><p>Tell people a little about you.</p>
            <div className="settings-avatar"><button type="button" className="avatar-edit" onClick={() => fileRef.current?.click()} aria-label="Change profile photo"><Avatar src={profile?.avatar_url} name={profile?.username} size="lg" /><span><Camera size={15} /></span></button><span><strong>{profile?.username}</strong><small>Make a lovely first impression.</small></span><input ref={fileRef} hidden type="file" accept="image/*" onChange={changeAvatar} /></div>
            <label>Username<input name="username" value={form.username} onChange={set} required minLength={3} maxLength={30} pattern="[A-Za-z0-9._]+" /></label>
            <label>Name<input name="full_name" value={form.full_name} onChange={set} maxLength={80} /></label>
            <label>Bio<textarea name="bio" value={form.bio} onChange={set} maxLength={250} rows={3} /><span className="character-count">{form.bio.length}/250</span></label>
            <label>Website<input type="url" name="website" value={form.website} onChange={set} placeholder="https://yourwebsite.com" /></label>
            <p className="settings-email">Email address <strong>{user.email}</strong><small>Change your email from your account settings.</small></p>
            <button type="submit" className="primary-button settings-save" disabled={busy}>{busy ? 'Saving…' : 'Save changes'}</button>
          </form>
          <section id="privacy" className="settings-card setting-toggle"><div><Shield size={20} /><span><strong>Private account</strong><small>Only followers can see your posts.</small></span></div><label className="switch"><input type="checkbox" checked={form.is_private} name="is_private" onChange={set} /><span /></label><button className="secondary-button privacy-save" onClick={savePrivacy} disabled={busy}>Save</button></section>
          <section id="password" className="settings-card"><h2>Change password</h2><p>Choose something secure and memorable.</p><form className="password-form" onSubmit={changePassword}><label>New password<input required type="password" name="password" autoComplete="new-password" minLength={8} /></label><label>Confirm password<input required type="password" name="confirm" autoComplete="new-password" minLength={8} /></label><button className="secondary-button" disabled={busy}>Update password</button></form></section>
          <section id="appearance" className="settings-card setting-toggle"><div>{theme === 'light' ? <Sun size={20} /> : <Moon size={20} />}<span><strong>Appearance</strong><small>{theme === 'light' ? 'Light theme' : 'Dark theme'} · Saved on this device</small></span></div><button className="secondary-button" onClick={toggleTheme}>{theme === 'light' ? <Moon size={15} /> : <Sun size={15} />}{theme === 'light' ? 'Dark mode' : 'Light mode'}</button></section>
          <div className="settings-back"><Check size={15} /> Changes stay on your account across devices. <Link to={`/profile/${profile?.username}`}>View profile</Link></div>
        </div>
      </div>
    </div>
  )
}
