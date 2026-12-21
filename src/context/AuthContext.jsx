import { useEffect, useMemo, useState } from 'react'
import { AuthContext } from './auth-context'
import { supabase } from '../lib/supabase'
import { getOwnProfile } from '../services/data'

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(Boolean(supabase))

  useEffect(() => {
    if (!supabase) return undefined

    supabase.auth.getSession().then(({ data, error }) => {
      if (error) console.error('Unable to restore the saved session:', error.message)
      setSession(data?.session ?? null)
      setLoading(false)
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
      if (!nextSession) setProfile(null)
      setLoading(false)
    })
    return () => subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!session?.user?.id || !supabase) return undefined
    let active = true
    getOwnProfile(session.user.id)
      .then((data) => {
        if (active) setProfile(data)
      })
      .catch((error) => { if (active) console.error('Unable to load your profile:', error.message) })
    return () => { active = false }
  }, [session?.user?.id])

  const value = useMemo(() => ({
    session,
    user: session?.user ?? null,
    profile,
    setProfile,
    loading,
  }), [session, profile, loading])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
