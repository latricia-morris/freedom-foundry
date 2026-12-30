import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { safeReturnTo } from '@/lib/authReturnTo';
import { loginWithMfa, continueMfa, loginWithGoogle } from '@/lib/authMfa';
import GoogleIcon from '@/components/GoogleIcon';
import EmberBackdrop from '@/components/auth/EmberBackdrop';
import LoginHero from '@/components/auth/LoginHero';
import {
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  LockKeyhole,
  Mail } from
'lucide-react';

const basePath = import.meta.env.BASE_URL.replace(/\/$/, '');

const FIELD =
'h-11 w-full min-w-0 rounded-[8px] border border-white/[0.14] bg-black/30 py-3 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-white/30 hover:border-white/25 focus:border-[#D8754A]/75 focus:bg-black/40 focus:ring-4 focus:ring-[#D8754A]/10 sm:h-12';

const LABEL =
'mb-2 block font-sans text-[9px] font-medium uppercase tracking-[0.13em] text-[#D7D0C8]/65 sm:text-[10px]';

const PRIMARY =
'group relative flex w-full items-center justify-center gap-2.5 overflow-hidden rounded-[7px] bg-[linear-gradient(105deg,#9F1824_0%,#D55835_47%,#E29A61_100%)] px-5 py-3 text-[11px] font-medium uppercase tracking-[0.10em] text-white shadow-[0_8px_22px_rgba(184,52,32,0.22)] transition duration-300 hover:brightness-110 hover:shadow-[0_12px_28px_rgba(217,117,74,0.30)] focus:outline-none focus:ring-4 focus:ring-[#D8754A]/25 disabled:opacity-60';

export default function FreedomFoundryLoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const returnTo = safeReturnTo();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const result = await loginWithMfa(email, password);
      if (result?.mfa_required) {
        await continueMfa(result, returnTo);
        return;
      }
      window.location.href = returnTo;
    } catch (err) {
      setError(err.message || 'Sign in failed. Check your email and password.');
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setGoogleLoading(true);
    setError('');
    try {
      await loginWithGoogle(returnTo);
    } catch (err) {
      setError(err.message || 'Google sign-in could not start. Please try again.');
      setGoogleLoading(false);
    }
  };

  const withReturnTo = (path) =>
  returnTo !== '/' ? `${path}?returnTo=${encodeURIComponent(returnTo)}` : path;

  return (
    <div className="relative min-h-[100dvh] overflow-x-hidden bg-[#050506] text-[#F3F4F6]">
      <EmberBackdrop />

      <header className="relative z-20">
        <div className="mx-auto flex max-w-[1520px] items-center justify-between gap-4 px-4 py-4 sm:px-8 sm:py-6 lg:px-12 lg:py-7">
          <Link to="/" className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <img
              src={`${basePath}/forge-logo.png`}
              alt="Freedom Foundry"
              className="h-9 w-9 shrink-0 object-contain drop-shadow-[0_0_18px_rgba(226,110,60,0.22)] sm:h-12 sm:w-12" />
            
            <div className="min-w-0 leading-tight">
              <p className="truncate font-heading text-[13px] tracking-[0.055em] text-[#F3F4F6] sm:text-lg">
                FREEDOM FOUNDRY
              </p>

              <p className="mt-1 hidden truncate text-[10px] uppercase tracking-[0.19em] text-[#D7D0C8]/75 sm:block">
                By The Brand Revivalist®
              </p>
            </div>
          </Link>

          <a
            href="https://thebrandrevivalist.com"
            className="hidden shrink-0 items-center gap-2 text-xs font-medium uppercase tracking-[0.12em] text-white/60 transition hover:text-white sm:inline-flex">
            
            Return to TheBrandRevivalist.com
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.6} />
          </a>
        </div>
      </header>

      <main className="relative z-10 mx-auto flex min-h-[calc(100dvh-68px)] w-full max-w-[1520px] items-center px-4 pb-8 sm:min-h-0 sm:px-8 sm:pb-12 sm:pt-6 lg:min-h-[calc(100dvh-104px)] lg:px-12 lg:py-12">
        <div className="grid w-full gap-10 lg:grid-cols-[minmax(620px,1fr)_460px] lg:items-center lg:gap-16 xl:gap-24">
          <LoginHero registerPath={withReturnTo('/register')} />

          <section className="relative mx-auto w-full min-w-0 max-w-[440px] overflow-hidden rounded-[10px] border border-white/[0.14] bg-[#090A0D]/[0.55] p-5 backdrop-blur-2xl sm:max-w-[460px] sm:p-7 lg:justify-self-end lg:p-8"
          style={{
            boxShadow:
            '0 30px 100px rgba(0,0,0,.56), inset 0 1px 0 rgba(255,255,255,.11), inset 0 -1px 0 rgba(255,255,255,.025)'
          }}>
            
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-[linear-gradient(180deg,rgba(255,255,255,.085)_0%,rgba(255,255,255,.018)_48%,transparent_100%)] sm:h-40" />
            
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-20 -top-24 h-56 w-56 rounded-full bg-[#C33C1B]/15 blur-3xl" />
            

            <div className="relative">
              <div className="flex items-center gap-3">
                <span className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#D8754A]/30 bg-[#D8754A]/10 text-[#E7A06B] sm:flex">
                  <LockKeyhole className="h-4 w-4" strokeWidth={1.8} />
                </span>

                <div className="min-w-0">
                  <p className="hidden font-sans text-[10px] font-medium uppercase tracking-[0.16em] text-[#D5A06A] sm:block">
                    Member access
                  </p>

                  <h2 className="font-heading text-[1.55rem] leading-none text-[#F3F4F6] sm:mt-1 sm:text-3xl">
                    Welcome back.
                  </h2>
                </div>
              </div>

              <p className="mt-5 hidden text-sm leading-6 text-[#D7D0C8]/75 sm:block">
                Sign in to access your Freedom Foundry workspace, resources,
                and brand-building tools.
              </p>

              <button
                type="button"
                onClick={handleGoogle}
                disabled={googleLoading}
                className="mt-5 flex w-full items-center justify-center gap-2.5 rounded-[7px] border border-white/[0.16] bg-white/[0.04] px-5 py-3 text-[11px] font-medium uppercase tracking-[0.10em] text-white transition duration-300 hover:bg-white/[0.09] focus:outline-none focus:ring-4 focus:ring-[#D8754A]/20 disabled:opacity-60 sm:mt-8">
                
                <GoogleIcon className="h-4 w-4" />
                {googleLoading ? 'Opening Google…' : 'Continue with Google'}
              </button>

              <div className="mt-4 flex items-center gap-4 sm:mt-5">
                <span aria-hidden="true" className="h-px flex-1 bg-white/[0.12]" />
                <span className="text-[9px] uppercase tracking-[0.2em] text-white/40">or</span>
                <span aria-hidden="true" className="h-px flex-1 bg-white/[0.12]" />
              </div>

              {error ?
              <p role="alert" className="mt-4 rounded-[7px] border border-[#B3232C]/40 bg-[#B3232C]/10 px-4 py-3 text-sm text-[#F0B4AE] sm:mt-5">
                  {error}
                </p> :
              null}

              <form className="mt-4 space-y-3.5 sm:mt-5 sm:space-y-5" onSubmit={handleSubmit}>
                <label className="block">
                  <span className={LABEL}>Email address</span>

                  <span className="relative block">
                    <Mail
                      className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35"
                      strokeWidth={1.7} />
                    
                    <input
                      type="email"
                      name="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className={FIELD} />
                    
                  </span>
                </label>

                <label className="block">
                  <span className={LABEL}>Password</span>

                  <span className="relative block">
                    <LockKeyhole
                      className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35"
                      strokeWidth={1.7} />
                    
                    <input
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      autoComplete="current-password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className={FIELD} />
                    

                    <button
                      type="button"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      onClick={() => setShowPassword((visible) => !visible)}
                      className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-[7px] text-white/45 transition hover:bg-white/10 hover:text-white">
                      
                      {showPassword ?
                      <EyeOff className="h-4 w-4" strokeWidth={1.7} /> :

                      <Eye className="h-4 w-4" strokeWidth={1.7} />
                      }
                    </button>
                  </span>
                </label>

                <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
                  <label className="flex cursor-pointer items-center gap-2 text-xs text-white/55">
                    <input
                      type="checkbox"
                      name="remember"
                      className="h-3.5 w-3.5 rounded-[3px] border-white/30 bg-black/30 accent-[#D8754A]" />
                    
                    Remember me
                  </label>

                  <Link
                    to={withReturnTo('/forgot-password')}
                    className="text-xs text-[#E9B27C] transition hover:text-white">
                    
                    Forgot password?
                  </Link>
                </div>

                <button type="submit" disabled={loading} className={PRIMARY}>
                  <span className="absolute inset-x-0 top-0 h-px bg-white/40" />
                  {loading ?
                  <span className="relative inline-flex items-center gap-2">
                      <Loader2 className="h-3.5 w-3.5 animate-spin" /> Signing in…
                    </span> :

                  <span className="relative">Log in to Freedom Foundry</span>
                  }
                  {!loading &&
                  <ArrowRight
                    className="relative h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                    strokeWidth={1.7} />

                  }
                </button>
              </form>

              <p className="mt-4 hidden text-center text-xs leading-5 text-white/50 sm:block">
                Signed up with Google?{' '}
                <Link to={withReturnTo('/forgot-password')} className="text-[#E9B27C] transition hover:text-white">
                  Set a password
                </Link>{' '}
                to also log in with your email.
              </p>

              <div className="mt-4 border-t border-white/[0.12] pt-4 text-center sm:mt-7 sm:pt-6">
                <p className="text-sm leading-6 text-white/55">
                  New to Freedom Foundry?{' '}
                  <Link
                    to={withReturnTo('/register')}
                    className="font-medium text-[#EDB985] transition hover:text-white">
                    
                    Create your free account.
                  </Link>
                </p>
              </div>
            </div>
          </section>
        </div>
      </main>

      <footer className="relative z-20 hidden border-t border-white/[0.06] sm:block lg:absolute lg:inset-x-0 lg:bottom-0 lg:border-t-0">
        <div className="mx-auto flex max-w-[1520px] flex-col gap-4 px-5 py-6 text-[9px] uppercase tracking-[0.11em] text-white/35 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-12 lg:py-0 lg:pb-6 lg:text-[10px] lg:tracking-[0.12em]">
          <span>© {new Date().getFullYear()} The Brand Revivalist®</span>

          <div className="flex items-center gap-5">
            <Link to="/privacy" className="transition hover:text-white/75">
              Privacy
            </Link>

            <Link to="/terms" className="transition hover:text-white/75">
              Terms
            </Link>
          </div>
        </div>
      </footer>
    </div>);

}