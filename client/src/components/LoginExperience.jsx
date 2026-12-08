import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Check, Clock3, Flame, Moon, Sparkles, Sun, Target } from 'lucide-react';

// These are the only decorative 3D images used in the intro. The supplied files
// belong in client/public/icons/intro with these exact filenames.
const introIconAssets = [
  { src: '/icons/intro/flame.png', label: 'Momentum' },
  { src: '/icons/intro/alarm-clock.png', label: 'Focus time' },
  { src: '/icons/intro/notebook.png', label: 'Capture ideas' },
  { src: '/icons/intro/target.png', label: 'Stay on track' }
];

function GoogleIcon(props) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <path fill="#4285F4" d="M23.49 12.27c0-.81-.07-1.59-.2-2.36H12v4.47h6.44c-.28 1.47-1.11 2.71-2.36 3.55l3.66 2.84c2.14-1.97 3.75-4.87 3.75-8.5z" />
      <path fill="#34A853" d="M12 23c3.24 0 5.97-1.07 7.96-2.91l-3.66-2.84c-1.01.67-2.31 1.09-4.3 1.09-3.13 0-5.78-2.7-6.71-5.54l-3.9 3.02C3.37 20.33 7.35 23 12 23z" />
      <path fill="#FBBC05" d="M5.29 14.6c-.24-.72-.38-1.49-.38-2.3s.14-1.58.38-2.3l-3.9-3.02C.5 8.78 0 10.33 0 12s.5 3.22 1.39 5.02l3.9-3.02z" />
      <path fill="#EA4335" d="M12 5.04c1.66 0 3.2.57 4.38 1.69l3.27-3.27C17.67 1.63 14.98 1 12 1 7.35 1 3.37 3.67 1.39 7.56l3.9 3.02C6.22 7.74 8.87 5.04 12 5.04z" />
    </svg>
  );
}

function GithubIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12 2C6.48 2 2 6.58 2 12.23c0 4.51 2.87 8.34 6.84 9.69.5.1.68-.22.68-.49l-.01-1.73c-2.78.62-3.37-1.21-3.37-1.21-.45-1.18-1.11-1.5-1.11-1.5-.91-.64.07-.63.07-.63 1 .08 1.53 1.05 1.53 1.05.89 1.56 2.34 1.11 2.91.85.09-.66.35-1.11.64-1.37-2.22-.26-4.56-1.14-4.56-5.07 0-1.12.39-2.04 1.03-2.76-.1-.26-.45-1.31.1-2.72 0 0 .84-.28 2.75 1.05A9.4 9.4 0 0 1 12 7.08c.85 0 1.71.12 2.51.34 1.91-1.33 2.75-1.05 2.75-1.05.55 1.41.2 2.46.1 2.72.64.72 1.03 1.64 1.03 2.76 0 3.94-2.34 4.8-4.57 5.06.36.32.68.94.68 1.9l-.01 2.61c0 .27.18.59.69.49A10.25 10.25 0 0 0 22 12.23C22 6.58 17.52 2 12 2Z" />
    </svg>
  );
}

function MicrosoftIcon(props) {
  return (
    <svg viewBox="0 0 23 23" aria-hidden="true" {...props}>
      <rect x="0" y="0" width="11" height="11" fill="#F25022" />
      <rect x="12" y="0" width="11" height="11" fill="#7FBA00" />
      <rect x="0" y="12" width="11" height="11" fill="#00A4EF" />
      <rect x="12" y="12" width="11" height="11" fill="#FFB900" />
    </svg>
  );
}

export default function LoginExperience({
  heroRef,
  landingTheme,
  toggleLandingTheme,
  loadingMsg,
  isRegister,
  setIsRegister,
  email,
  setEmail,
  password,
  setPassword,
  name,
  setName,
  handleSubmit,
  handleOAuthLogin,
  showSandboxModal,
  setShowSandboxModal,
  sandboxProvider,
  sandboxEmail,
  setSandboxEmail,
  sandboxName,
  setSandboxName,
  sandboxAvatar,
  setSandboxAvatar,
  handleSandboxSubmit
}) {
  const [loadedIntroIcons, setLoadedIntroIcons] = useState([]);

  const markIconLoaded = (src) => {
    setLoadedIntroIcons((current) => current.includes(src) ? current : [...current, src]);
  };

  return (
    <div ref={heroRef} className="login-page tech-grid min-h-screen text-themeText">
      <header className="login-topbar">
        <div className="login-topbar-inner">
          <a className="login-brand" href="#top" aria-label="FocusForge home">
            <span className="login-brand-mark" aria-hidden="true">F</span>
            <span>FocusForge</span>
          </a>
          <button
            className="login-theme-toggle"
            onClick={toggleLandingTheme}
            type="button"
            aria-label={landingTheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={landingTheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {landingTheme === 'dark' ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
          </button>
        </div>
      </header>

      <main id="top" className="login-layout">
        <section className="login-hero" aria-labelledby="login-hero-title">
          <div className="login-eyebrow gsap-fade-in">
            <span className="login-eyebrow-icon"><Sparkles size={15} aria-hidden="true" /></span>
            Study with purpose
          </div>
          <h1 id="login-hero-title" className="login-hero-title">
            <span className="gsap-title-word">Build focus.</span>
            <span className="login-hero-highlight gsap-title-word">Keep momentum.</span>
          </h1>
          <p className="login-hero-copy gsap-fade-in">
            Plan less. Study more. Turn every session into steady progress.
          </p>

          <div className="intro-icon-preloads" aria-hidden="true">
            {introIconAssets.map((icon) => (
              <img key={icon.src} src={icon.src} alt="" onLoad={() => markIconLoaded(icon.src)} />
            ))}
          </div>
          {loadedIntroIcons.length > 0 && (
            <motion.div
              className="intro-icon-stage login-intro-icon-stage"
              initial="hidden"
              animate="visible"
              variants={{ visible: { transition: { staggerChildren: 0.12 } } }}
              aria-label="FocusForge tools"
            >
              {introIconAssets.filter((icon) => loadedIntroIcons.includes(icon.src)).map((icon) => (
                <motion.figure
                  key={icon.src}
                  className="intro-icon-card"
                  variants={{ hidden: { opacity: 0, y: 14, scale: 0.94 }, visible: { opacity: 1, y: 0, scale: 1 } }}
                  transition={{ duration: 0.5, ease: 'easeOut' }}
                >
                  <img src={icon.src} alt={icon.label} />
                  <figcaption>{icon.label}</figcaption>
                </motion.figure>
              ))}
            </motion.div>
          )}

          <div className="login-study-card gsap-fade-in">
            <div className="login-study-card-header">
              <span>Today’s plan</span>
              <span className="login-ready"><i aria-hidden="true" /> Ready when you are</span>
            </div>
            <div className="login-metrics" aria-label="A preview of FocusForge progress tracking">
              <div className="login-metric">
                <span><Flame size={13} aria-hidden="true" /> Streak</span>
                <strong>7 days</strong>
              </div>
              <div className="login-metric">
                <span><Target size={13} aria-hidden="true" /> Sessions</span>
                <strong>4 <small>/ 5</small></strong>
              </div>
              <div className="login-metric">
                <span><Clock3 size={13} aria-hidden="true" /> Focused</span>
                <strong>2h 40m</strong>
              </div>
            </div>
          </div>

          <div className="login-quote gsap-fade-in">
            <span className="login-quote-mark" aria-hidden="true">“</span>
            <p>Small sessions add up.</p>
            <span className="login-quote-rule" aria-hidden="true" />
          </div>
        </section>

        <section className="login-panel gsap-side-panel" aria-labelledby="login-title">
          {loadingMsg ? (
            <div className="login-loading-card" role="status" aria-live="polite">
              <div className="login-spinner" aria-hidden="true" />
              <p>{loadingMsg}</p>
              <div className="login-loading-track" aria-hidden="true"><span /></div>
            </div>
          ) : (
            <div className="login-card">
              <div className="login-heading">
                <span className="login-heading-kicker">FOCUSFORGE / YOUR STUDY SPACE</span>
                <h2 id="login-title">{isRegister ? 'Create your account' : 'Welcome back'}</h2>
                <p>{isRegister ? 'Set up your space and start building momentum.' : 'Continue your study streak.'}</p>
              </div>

              <div className="login-social-options" aria-label="Sign in with another account">
                <button type="button" className="login-social-button" onClick={() => handleOAuthLogin('google')} aria-label="Continue with Google">
                  <GoogleIcon /> <span>Google</span>
                </button>
                <button type="button" className="login-social-button" onClick={() => handleOAuthLogin('github')} aria-label="Continue with GitHub">
                  <GithubIcon className="login-github-icon" /> <span>GitHub</span>
                </button>
                <button type="button" className="login-social-button" onClick={() => handleOAuthLogin('microsoft')} aria-label="Continue with Microsoft">
                  <MicrosoftIcon /> <span>Microsoft</span>
                </button>
              </div>

              <div className="login-divider"><span>or continue with email</span></div>

              <form className="login-form" onSubmit={handleSubmit}>
                {isRegister && (
                  <div className="login-field">
                    <label htmlFor="register-name">Full name</label>
                    <input
                      id="register-name"
                      name="name"
                      type="text"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      required
                      autoComplete="name"
                      placeholder="Your name"
                    />
                  </div>
                )}
                <div className="login-field">
                  <label htmlFor="login-email">Email address</label>
                  <input
                    id="login-email"
                    name="email"
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    required
                    autoComplete="email"
                    placeholder="you@university.edu"
                  />
                </div>
                <div className="login-field">
                  <label htmlFor="login-password">Password</label>
                  <input
                    id="login-password"
                    name="password"
                    type="password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    required
                    autoComplete={isRegister ? 'new-password' : 'current-password'}
                    placeholder="Enter your password"
                  />
                </div>
                <button className="login-submit-button" type="submit">
                  <span>{isRegister ? 'Create account' : 'Sign in'}</span>
                  <ArrowRight size={17} aria-hidden="true" />
                </button>
              </form>

              <p className="login-signup">
                {isRegister ? 'Already have an account?' : 'New to FocusForge?'}{' '}
                <button type="button" onClick={() => setIsRegister(!isRegister)}>
                  {isRegister ? 'Sign in' : 'Create an account'}
                </button>
              </p>
            </div>
          )}
        </section>
      </main>

      {showSandboxModal && (
        <div className="login-modal-backdrop">
          <section className="login-modal" role="dialog" aria-modal="true" aria-labelledby="sandbox-modal-title">
            <button className="login-modal-cancel" type="button" onClick={() => setShowSandboxModal(false)}>Cancel</button>
            <div className="login-modal-heading">
              <h2 id="sandbox-modal-title">{sandboxProvider} sandbox sign-in</h2>
              <p>The backend is offline. Review the local profile details to continue.</p>
            </div>
            <form className="login-form" onSubmit={handleSandboxSubmit}>
              <div className="login-field">
                <label htmlFor="sandbox-name">Full name</label>
                <input id="sandbox-name" type="text" required value={sandboxName} onChange={(event) => setSandboxName(event.target.value)} />
              </div>
              <div className="login-field">
                <label htmlFor="sandbox-email">Email address</label>
                <input id="sandbox-email" type="email" required value={sandboxEmail} onChange={(event) => setSandboxEmail(event.target.value)} />
              </div>
              <div className="login-field">
                <label htmlFor="sandbox-avatar">Profile avatar URL</label>
                <input id="sandbox-avatar" type="url" value={sandboxAvatar} onChange={(event) => setSandboxAvatar(event.target.value)} placeholder="https://example.com/avatar.jpg" />
              </div>
              <button className="login-submit-button" type="submit">
                <span>Continue with {sandboxProvider}</span>
                <Check size={17} aria-hidden="true" />
              </button>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
