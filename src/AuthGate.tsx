import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { supabase } from './supabase'
import App from './App'

export default function AuthGate() {
  const [session, setSession] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setLoading(false)
    })

    const { data } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setSession(session)
      }
    )

    return () => data.subscription.unsubscribe()
  }, [])

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setMessage('')
    setBusy(true)

    try {
      if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({
          email,
          password
        })

        if (error) throw error

        setMessage(
          data.session
            ? '회원가입이 완료됐습니다.'
            : '이메일 인증을 확인해 주세요.'
        )
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password
        })

        if (error) throw error
      }
    } catch (error: any) {
      setMessage(error.message || '오류가 발생했습니다.')
    } finally {
      setBusy(false)
    }
  }

  if (loading) return <div>불러오는 중...</div>

  if (session) return <App />

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">SM</div>
        <h1>STUDY MANAGER</h1>
        <p className="auth-description">나만의 학습 관리 공간</p>

        <div className="auth-tabs">
          <button onClick={() => setMode('login')}>
            로그인
          </button>
          <button onClick={() => setMode('signup')}>
            회원가입
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <label>이메일</label>
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="이메일 입력"
            required
          />

          <label>비밀번호</label>
          <input
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="비밀번호 입력"
            minLength={6}
            required
          />

          <button type="submit" disabled={busy}>
            {busy ? '처리 중...' : mode === 'login' ? '로그인' : '회원가입'}
          </button>
        </form>

        {message && <p>{message}</p>}
      </div>
    </div>
  )
}