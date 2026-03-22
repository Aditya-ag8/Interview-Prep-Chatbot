import { useState, useEffect } from 'react'
import { Eye, EyeOff, ArrowRight } from 'lucide-react'

function Auth({ onLogin }) {
  const [isLogin, setIsLogin] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [agreedToTerms, setAgreedToTerms] = useState(false)
  const [animate, setAnimate] = useState(false)

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: ''
  })

  useEffect(() => {
    setAnimate(true)
  }, [])

  const handleSubmit = (e) => {
    e.preventDefault()

    if (!isLogin && !agreedToTerms) {
      alert('Please agree to the Terms & Conditions')
      return
    }

    if (isLogin) {
      if (formData.email && formData.password) {
        localStorage.setItem('userEmail', formData.email)
        localStorage.setItem('userName', formData.firstName || 'User')
        onLogin()
      } else {
        alert('Please enter email and password')
      }
    } else {
      if (formData.firstName && formData.email && formData.password) {
        localStorage.setItem('userEmail', formData.email)
        localStorage.setItem('userName', formData.firstName)
        onLogin()
      } else {
        alert('Please fill in all required fields')
      }
    }
  }

  const handleGoogleLogin = () => {
    localStorage.setItem('userEmail', 'google-user@gmail.com')
    localStorage.setItem('userName', 'Google User')
    onLogin()
  }

  const handleAppleLogin = () => {
    localStorage.setItem('userEmail', 'apple-user@icloud.com')
    localStorage.setItem('userName', 'Apple User')
    onLogin()
  }

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  return (
    <div className="flex min-h-screen relative overflow-hidden font-sans selection:bg-rose-100">

      {/* Floating Orbs - More Subtle & Elegant */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-rose-200/30 blur-[120px] animate-float"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-orange-100/30 blur-[120px] animate-float" style={{ animationDelay: '3s' }}></div>

      <div className="w-full flex items-center justify-center p-6 relative z-10">
        <div className={`w-full max-w-[1000px] grid lg:grid-cols-2 gap-12 items-center transition-all duration-1000 transform ${animate ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>

          {/* Left Side: Hero Text */}
          <div className="hidden lg:block space-y-8 pr-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/40 border border-white/60 backdrop-blur-md shadow-sm ring-1 ring-white/50">
              <span className="w-2 h-2 rounded-full bg-rose-400 animate-pulse"></span>
              <span className="text-xs font-semibold text-slate-600 tracking-wide uppercase">AI Interview Assistant</span>
            </div>

            <h1 className="text-6xl font-semibold tracking-tight text-slate-800 leading-[1.1]">
              Bloom in your <br />
              <span className="text-gradient">new career.</span>
            </h1>

            <p className="text-lg text-slate-600 leading-relaxed max-w-md">
              Let your potential unfold. Our AI helps you prepare, practice, and grow into your dream role with confidence.
            </p>

            <div className="flex items-center gap-4 pt-4">
              <div className="flex -space-x-4">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="w-10 h-10 rounded-full border-2 border-white bg-slate-100" />
                ))}
              </div>
              <div className="text-sm font-medium text-slate-600">
                Join 10,000+ others
              </div>
            </div>
          </div>

          {/* Right Side: Auth Card */}
          <div className="glass-panel rounded-[2rem] p-8 md:p-10 w-full max-w-md mx-auto relative overflow-hidden">
            <div className="relative z-10">
              <div className="text-center mb-8">
                <h2 className="text-2xl font-semibold text-slate-800 mb-2">
                  {isLogin ? 'Welcome back' : 'Create account'}
                </h2>
                <p className="text-sm text-slate-500">
                  {isLogin ? 'Enter your details to access your account' : 'Start your journey with us today'}
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {!isLogin && (
                  <div className="grid grid-cols-2 gap-4">
                    <input
                      type="text"
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleChange}
                      placeholder="First name"
                      className="w-full px-5 py-4 bg-white border border-rose-100 rounded-xl text-rose-950 placeholder-rose-300 focus:outline-none focus:border-pink-400 focus:ring-1 focus:ring-pink-400 transition-all font-medium text-sm shadow-sm"
                      required={!isLogin}
                    />
                    <input
                      type="text"
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleChange}
                      placeholder="Last name"
                      className="w-full px-5 py-4 bg-white border border-rose-100 rounded-xl text-rose-950 placeholder-rose-300 focus:outline-none focus:border-pink-400 focus:ring-1 focus:ring-pink-400 transition-all font-medium text-sm shadow-sm"
                    />
                  </div>
                )}

                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Email address"
                  className="w-full px-5 py-4 bg-white border border-rose-100 rounded-xl text-rose-950 placeholder-rose-300 focus:outline-none focus:border-pink-400 focus:ring-1 focus:ring-pink-400 transition-all font-medium text-sm shadow-sm"
                  required
                />

                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Password"
                    className="w-full px-5 py-4 bg-white border border-rose-100 rounded-xl text-rose-950 placeholder-rose-300 focus:outline-none focus:border-pink-400 focus:ring-1 focus:ring-pink-400 transition-all font-medium text-sm shadow-sm"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-5 top-1/2 -translate-y-1/2 text-rose-400 hover:text-rose-600 transition-colors"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>

                {!isLogin && (
                  <label className="flex items-center gap-3 px-1 cursor-pointer group">
                    <div className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all ${agreedToTerms ? 'bg-rose-500 border-rose-500' : 'border-rose-200 group-hover:border-rose-300 bg-white'}`}>
                      {agreedToTerms && <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
                    </div>
                    <input
                      type="checkbox"
                      className="hidden"
                      checked={agreedToTerms}
                      onChange={(e) => setAgreedToTerms(e.target.checked)}
                    />
                    <span className="text-xs text-rose-600/80 group-hover:text-rose-800 transition-colors">
                      I agree to the <span className="text-rose-600 hover:underline font-semibold">Terms</span> & <span className="text-rose-600 hover:underline font-semibold">Privacy</span>
                    </span>
                  </label>
                )}

                <button
                  type="submit"
                  className="w-full py-4 rounded-xl bg-gradient-to-r from-rose-500 to-pink-500 text-white font-semibold text-sm hover:opacity-90 active:scale-[0.98] transition-all duration-200 mt-2 shadow-lg shadow-rose-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLogin ? 'Sign In' : 'Create Account'}
                </button>
              </form>

              <div className="relative my-8">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-rose-100"></div>
                </div>
                <div className="relative flex justify-center text-xs uppercase tracking-widest">
                  <span className="px-2 bg-transparent text-rose-400">Or continue with</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={handleGoogleLogin}
                  className="glass-button py-3 px-4 rounded-xl flex items-center justify-center gap-2 group bg-white border-rose-100 hover:bg-rose-50"
                >
                  <svg className="w-5 h-5" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                  </svg>
                  <span className="text-sm font-medium text-rose-700 group-hover:text-rose-900">Google</span>
                </button>
                <button
                  onClick={handleAppleLogin}
                  className="glass-button py-3 px-4 rounded-xl flex items-center justify-center gap-2 group bg-white border-rose-100 hover:bg-rose-50"
                >
                  <svg className="w-5 h-5 text-rose-800" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
                  </svg>
                  <span className="text-sm font-medium text-rose-700 group-hover:text-rose-900">Apple</span>
                </button>
              </div>

              <div className="mt-8 text-center">
                <p className="text-sm text-rose-500">
                  {isLogin ? "Don't have an account?" : "Already have an account?"}
                  <button
                    onClick={() => {
                      setIsLogin(!isLogin)
                      setAgreedToTerms(false)
                    }}
                    className="ml-2 text-rose-600 hover:text-rose-700 hover:underline focus:outline-none transition-all font-medium"
                  >
                    {isLogin ? 'Sign up' : 'Log in'}
                  </button>
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Floating Back Button */}
        <button className="absolute top-8 right-8 glass-button px-4 py-2 rounded-full flex items-center gap-2 text-rose-500 hover:text-rose-900 transition-all text-sm font-medium bg-white/50 hover:bg-white/80">
          <span>Back to site</span>
          <ArrowRight size={14} />
        </button>
      </div>
    </div>
  )
}

export default Auth