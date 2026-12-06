import { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { motion } from 'framer-motion';
import { Sparkles, ArrowRight, Target, Terminal, Sun, Moon } from 'lucide-react';

// These are the only decorative images permitted in the intro. Place the four
// user-supplied files in client/public/icons/intro using these filenames.
const introIconAssets = [
  { src: '/icons/intro/flame.png', label: 'Momentum' },
  { src: '/icons/intro/alarm-clock.png', label: 'Focus time' },
  { src: '/icons/intro/notebook.png', label: 'Capture ideas' },
  { src: '/icons/intro/target.png', label: 'Stay on track' }
];

const GithubIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482C19.138 20.193 22 16.436 22 12.017 22 6.484 17.522 2 12 2z" />
  </svg>
);

const GoogleIcon = (props) => (
  <svg viewBox="0 0 24 24" {...props}>
    <path fill="#EA4335" d="M12 5.04c1.66 0 3.2.57 4.38 1.69l3.27-3.27C17.67 1.63 14.98 1 12 1 7.35 1 3.37 3.67 1.39 7.56l3.9 3.02C6.22 7.74 8.87 5.04 12 5.04z" />
    <path fill="#4285F4" d="M23.49 12.27c0-.81-.07-1.59-.2-2.36H12v4.47h6.44c-.28 1.47-1.11 2.71-2.36 3.55l3.66 2.84c2.14-1.97 3.75-4.87 3.75-8.5z" />
    <path fill="#FBBC05" d="M5.29 14.6c-.24-.72-.38-1.49-.38-2.3s.14-1.58.38-2.3l-3.9-3.02C.5 8.78 0 10.33 0 12s.5 3.22 1.39 5.02l3.9-3.02z" />
    <path fill="#34A853" d="M12 23c3.24 0 5.97-1.07 7.96-2.91l-3.66-2.84c-1.01.67-2.31 1.09-4.3 1.09-3.13 0-5.78-2.7-6.71-5.54l-3.9 3.02C3.37 20.33 7.35 23 12 23z" />
  </svg>
);

const MicrosoftIcon = (props) => (
  <svg viewBox="0 0 23 23" {...props}>
    <rect x="0" y="0" width="11" height="11" fill="#F25022" />
    <rect x="12" y="0" width="11" height="11" fill="#7FBA00" />
    <rect x="0" y="12" width="11" height="11" fill="#00A4EF" />
    <rect x="12" y="12" width="11" height="11" fill="#FFB900" />
  </svg>
);

function Home({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isRegister, setIsRegister] = useState(false);
  const [loadingMsg, setLoadingMsg] = useState('');
  const [landingTheme, setLandingTheme] = useState(() => localStorage.getItem('theme') || 'dark');
  const [loadedIntroIcons, setLoadedIntroIcons] = useState([]);
  const heroRef = useRef(null);

  // Vercel/Static offline states
  const [isBackendOnline, setIsBackendOnline] = useState(false);
  const [showSandboxModal, setShowSandboxModal] = useState(false);
  const [sandboxProvider, setSandboxProvider] = useState('');
  const [sandboxEmail, setSandboxEmail] = useState('');
  const [sandboxName, setSandboxName] = useState('');
  const [sandboxAvatar, setSandboxAvatar] = useState('');

  useEffect(() => {
    // Check if Express backend is online
    fetch('/status')
      .then(res => {
        if (res.ok) {
          setIsBackendOnline(true);
        }
      })
      .catch(() => {
        setIsBackendOnline(false);
      });
  }, []);

  const triggerSandboxOAuth = (provider) => {
    setSandboxProvider(provider);
    if (provider === 'google') {
      setSandboxEmail('sayan@gmail.com');
      setSandboxName('Sayan Som');
      setSandboxAvatar('https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150&q=80');
    } else if (provider === 'github') {
      setSandboxEmail('github-coder@github.com');
      setSandboxName('Octocat Developer');
      setSandboxAvatar('https://images.unsplash.com/photo-1618401471353-b98aedd07871?auto=format&fit=crop&w=150&h=150&q=80');
    } else {
      setSandboxEmail('ms-academic@outlook.com');
      setSandboxName('Microsoft Scholar');
      setSandboxAvatar('https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=150&h=150&q=80');
    }
    setShowSandboxModal(true);
  };

  // Toggle Theme helper inside Landing Page
  const toggleLandingTheme = () => {
    const nextTheme = landingTheme === 'light' ? 'dark' : 'light';
    setLandingTheme(nextTheme);
    localStorage.setItem('theme', nextTheme);
    if (nextTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  useEffect(() => {
    // Sync document class on load
    if (landingTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.gsap-title-word',
        { y: 60, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, ease: 'power4.out', stagger: 0.15 }
      );
      gsap.fromTo(
        '.gsap-fade-in',
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, delay: 0.5, duration: 0.8, stagger: 0.1 }
      );
      gsap.fromTo(
        '.gsap-side-panel',
        { opacity: 0, x: 50 },
        { opacity: 1, x: 0, delay: 0.3, duration: 0.9, ease: 'power3.out' }
      );
    }, heroRef);

    return () => ctx.revert();
  }, [landingTheme]);

  const handleOAuthLogin = (provider) => {
    if (isBackendOnline) {
      setLoadingMsg(`AUTHENTICATING HANDSHAKE VIA ${provider.toUpperCase()}...`);
      setTimeout(() => {
        window.location.href = `/api/auth/${provider}`;
      }, 800);
    } else {
      triggerSandboxOAuth(provider);
    }
  };

  const handleSandboxSubmit = (e) => {
    e.preventDefault();
    setLoadingMsg(`VERIFYING SANDBOX TOKENS VIA ${sandboxProvider.toUpperCase()}...`);
    setShowSandboxModal(false);

    // Save user to localStorage database
    let localUsers;
    try {
      localUsers = JSON.parse(localStorage.getItem('focusforge_users') || '[]');
    } catch {
      localUsers = [];
    }

    let existingUser = localUsers.find(u => u.email.toLowerCase() === sandboxEmail.toLowerCase());
    if (!existingUser) {
      existingUser = {
        id: 'usr-' + Date.now(),
        _id: 'usr-' + Date.now(),
        email: sandboxEmail.toLowerCase(),
        name: sandboxName,
        avatarUrl: sandboxAvatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150&q=80',
        streak: 5,
        authProvider: sandboxProvider
      };
      localUsers.push(existingUser);
      localStorage.setItem('focusforge_users', JSON.stringify(localUsers));
    }

    localStorage.setItem('authToken', 'local-token-' + existingUser.id);
    localStorage.setItem('focusforge_current_user', JSON.stringify(existingUser));

    setTimeout(() => {
      onLogin(existingUser);
    }, 1200);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoadingMsg(isRegister ? 'COMPILING NEW USER CRUCIBLE...' : 'VERIFYING SECURITY TOKENS...');

    try {
      const endpoint = isRegister ? '/api/auth/register' : '/api/auth/login';
      const payload = isRegister ? { email, password, name } : { email, password };

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        const data = await response.json();
        localStorage.setItem('authToken', data.token);
        // Map backend returned user block to frontend onLogin expectations
        onLogin({
          id: data.user.id || data.user._id,
          name: data.user.name,
          email: data.user.email,
          streak: 5,
          avatarUrl: data.user.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&h=150&q=80'
        });
      } else {
        const errData = await response.json();
        alert(errData.message || 'Authentication credentials rejected.');
        setLoadingMsg('');
      }
    } catch (err) {
      console.warn('Backend server unreachable, falling back to client-side localStorage auth:', err.message);
      
      // Simulate database using localStorage
      let localUsers;
      try {
        localUsers = JSON.parse(localStorage.getItem('focusforge_users') || '[]');
      } catch {
        localUsers = [];
      }

      if (isRegister) {
        const userExists = localUsers.some(u => u.email.toLowerCase() === email.toLowerCase());
        if (userExists) {
          alert('Email already registered locally.');
          setLoadingMsg('');
          return;
        }

        const newUser = {
          id: 'usr-' + Date.now(),
          _id: 'usr-' + Date.now(),
          email: email.toLowerCase(),
          name: name,
          avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&h=150&q=80',
          streak: 5,
          password: password,
          authProvider: 'email'
        };

        localUsers.push(newUser);
        localStorage.setItem('focusforge_users', JSON.stringify(localUsers));
        localStorage.setItem('authToken', 'local-token-' + newUser.id);
        localStorage.setItem('focusforge_current_user', JSON.stringify(newUser));

        setTimeout(() => {
          onLogin(newUser);
        }, 800);
      } else {
        const matchedUser = localUsers.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
        if (matchedUser) {
          localStorage.setItem('authToken', 'local-token-' + matchedUser.id);
          localStorage.setItem('focusforge_current_user', JSON.stringify(matchedUser));
          setTimeout(() => {
            onLogin(matchedUser);
          }, 800);
        } else {
          alert('Invalid credentials. If you are a new user, please click "New entity? Sign up" below to sign up.');
          setLoadingMsg('');
        }
      }
    }
  };

  return (
    <div
      ref={heroRef}
      className="min-h-screen bg-themeBg text-themeText flex flex-col relative overflow-hidden transition-all duration-300 tech-grid"
    >
      {/* Top Banner Header */}
      <header className="border-b border-themeBorder bg-themeCard/90 backdrop-blur w-full z-20 sticky top-0">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl font-black bg-gradient-to-r from-themeAccent to-amber-500 bg-clip-text text-transparent tracking-tighter uppercase select-none">
              FocusForge
            </span>
            <div className="h-5 w-[1px] bg-themeBorder" />
            <span className="text-[9px] font-mono tracking-widest text-themeText/50 uppercase">
              STUDY ENGINE V1.2
            </span>
          </div>

          <button
            onClick={toggleLandingTheme}
            className="p-2 border border-themeBorder hover:border-themeAccent text-themeText hover:text-themeTextH transition-all"
            title="Toggle System Theme"
          >
            {landingTheme === 'dark' ? <Sun className="w-4.5 h-4.5" /> : <Moon className="w-4.5 h-4.5" />}
          </button>
        </div>
      </header>

      {/* Main Split Grid */}
      <div className="flex-1 max-w-7xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 border-x border-themeBorder bg-themeBg/90 z-10 items-stretch">
        
        {/* Left Grid: Title, Monospace details, Interactive Blueprint Widget */}
        <div className="lg:col-span-7 p-8 lg:p-12 flex flex-col justify-center border-b lg:border-b-0 lg:border-r border-themeBorder">
          <div className="max-w-xl space-y-6">
            <div className="gsap-fade-in inline-flex items-center gap-2 px-3 py-1 bg-themeAccent/10 border border-themeAccent/20 text-themeAccent text-[10px] font-mono uppercase tracking-widest font-black">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Orchestrated Consistency Platform</span>
            </div>

            <h1 className="text-4xl sm:text-6xl font-black tracking-tight leading-none text-themeTextH uppercase">
              <span className="gsap-title-word block">Forge Your</span>
              <span className="gsap-title-word block text-themeAccent">Focus & Streak.</span>
            </h1>

            <p className="gsap-fade-in text-xs sm:text-sm text-themeText/70 leading-relaxed font-mono">
              Stop planning paralysis. Build a daily study plan, capture useful notes, and keep your learning on track with focused Pomodoro sessions.
            </p>

            <div className="intro-icon-preloads" aria-hidden="true">
              {introIconAssets.map((icon) => (
                <img
                  key={icon.src}
                  src={icon.src}
                  alt=""
                  onLoad={() => setLoadedIntroIcons((current) => current.includes(icon.src) ? current : [...current, icon.src])}
                />
              ))}
            </div>

            {loadedIntroIcons.length > 0 && (
              <motion.div
                className="intro-icon-stage"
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

            {/* Interactive Blueprint Mock Widget */}
            <div className="gsap-fade-in border border-themeBorder bg-themeCard/50 p-5 font-mono space-y-4 hover:border-themeAccent transition-colors group">
              <div className="flex items-center justify-between border-b border-themeBorder pb-2.5">
                <div className="flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-themeAccent" />
                  <span className="text-[10px] font-bold text-themeTextH uppercase">blueprint_matrix.exe</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                  <span className="text-[9px] font-bold text-emerald-500 uppercase">matrix_online</span>
                </div>
              </div>

              {/* Mock Dashboard metrics inside landing page */}
              <div className="grid grid-cols-3 gap-3">
                <div className="p-3 border border-themeBorder bg-themeBg text-center">
                  <span className="block text-[8px] uppercase tracking-wider text-themeText/50">Active Streak</span>
                  <span className="text-lg font-black text-themeTextH group-hover:text-themeAccent transition-colors">7 Days</span>
                </div>
                <div className="p-3 border border-themeBorder bg-themeBg text-center">
                  <span className="block text-[8px] uppercase tracking-wider text-themeText/50">Task Efficiency</span>
                  <span className="text-lg font-black text-themeTextH">92.4%</span>
                </div>
                <div className="p-3 border border-themeBorder bg-themeBg text-center">
                  <span className="block text-[8px] uppercase tracking-wider text-themeText/50">Total Focus</span>
                  <span className="text-lg font-black text-themeTextH">18.5h</span>
                </div>
              </div>

              {/* Progress Bar widget */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[9px]">
                  <span className="text-themeText/60 uppercase">System Calibration progress</span>
                  <span className="font-bold text-themeAccent">85% COMPLETE</span>
                </div>
                <div className="w-full bg-themeBg h-1.5 border border-themeBorder">
                  <div className="bg-themeAccent h-full transition-all duration-1000 group-hover:w-[100%] w-[85%]" />
                </div>
              </div>
            </div>

            {/* Quick Features List */}
            <div className="gsap-fade-in grid grid-cols-1 gap-6 pt-4">
              <div className="flex gap-3 items-start">
                <div className="p-2 border border-themeBorder bg-themeCard/60 text-themeAccent flex-shrink-0">
                  <Target className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-[11px] font-black uppercase text-themeTextH font-mono">AI Study Copilot</h4>
                  <p className="text-[10px] text-themeText/60">Generate summary cards, quiz modules, and reflection steps.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Grid: Login & OAuth Forms */}
        <div className="lg:col-span-5 p-8 lg:p-12 flex flex-col justify-center gsap-side-panel">
          {loadingMsg ? (
            /* Loading State Animation */
            <div className="bg-themeCard border border-themeBorder p-8 text-center space-y-4 font-mono select-none">
              <div className="w-12 h-12 border-2 border-themeAccent border-t-transparent animate-spin mx-auto" />
              <p className="text-xs font-bold text-themeTextH uppercase tracking-widest">{loadingMsg}</p>
              <div className="w-full bg-themeBg h-1 border border-themeBorder overflow-hidden relative">
                <div className="bg-themeAccent absolute top-0 bottom-0 left-0 w-1/3 animate-[loadingBar_1.2s_infinite]" />
              </div>
            </div>
          ) : (
            /* Standard Login / Signup Form with OAuth */
            <div className="bg-themeCard border border-themeBorder p-6 sm:p-8 space-y-6 relative">
              <div className="text-center pb-4 border-b border-themeBorder">
                <h2 className="text-xl font-black text-themeTextH uppercase tracking-tight font-mono">
                  {isRegister ? 'Forge Credentials' : 'Core Identification'}
                </h2>
                <p className="text-[10px] text-themeText/50 font-mono mt-1.5 uppercase tracking-wider">
                  {isRegister ? 'Create profile to access system matrices' : 'Sign in to calibrate your schedule'}
                </p>
              </div>

              {/* OAuth buttons with brand logos */}
              <div className="space-y-2">
                <p className="text-[9px] font-bold text-themeText/40 uppercase tracking-widest mb-1.5 font-mono text-center">OAuth integrations</p>
                
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {/* Google */}
                  <button
                    onClick={() => handleOAuthLogin('google')}
                    className="flex items-center justify-center gap-2 border border-themeBorder hover:border-themeAccent bg-themeBg hover:bg-themeCard text-themeTextH px-3 py-2 text-[10px] uppercase font-bold font-mono transition-all"
                  >
                    <GoogleIcon className="w-3.5 h-3.5" />
                    <span>Google</span>
                  </button>

                  {/* GitHub */}
                  <button
                    onClick={() => handleOAuthLogin('github')}
                    className="flex items-center justify-center gap-2 border border-themeBorder hover:border-themeAccent bg-themeBg hover:bg-themeCard text-themeTextH px-3 py-2 text-[10px] uppercase font-bold font-mono transition-all"
                  >
                    <GithubIcon className="w-3.5 h-3.5 text-themeTextH" />
                    <span>GitHub</span>
                  </button>

                  {/* Microsoft */}
                  <button
                    onClick={() => handleOAuthLogin('microsoft')}
                    className="flex items-center justify-center gap-2 border border-themeBorder hover:border-themeAccent bg-themeBg hover:bg-themeCard text-themeTextH px-3 py-2 text-[10px] uppercase font-bold font-mono transition-all"
                  >
                    <MicrosoftIcon className="w-3.5 h-3.5" />
                    <span>Microsoft</span>
                  </button>
                </div>
              </div>

              {/* Separator */}
              <div className="relative flex py-2 items-center">
                <div className="flex-grow border-t border-themeBorder"></div>
                <span className="flex-shrink mx-4 text-[8px] font-bold uppercase tracking-widest text-themeText/40 font-mono">Or use system mail</span>
                <div className="flex-grow border-t border-themeBorder"></div>
              </div>

              {/* Main Credentials Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                {isRegister && (
                  <div>
                    <label className="block text-[9px] font-black uppercase tracking-widest text-themeText/60 mb-1.5 font-mono">Full Name</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      placeholder="e.g. John Doe"
                      className="w-full bg-themeBg border border-themeBorder px-4 py-3 text-xs text-themeTextH placeholder-themeText/30 focus:outline-none focus:border-themeAccent font-mono"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-[9px] font-black uppercase tracking-widest text-themeText/60 mb-1.5 font-mono">Email Address</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="you@university.edu"
                    className="w-full bg-themeBg border border-themeBorder px-4 py-3 text-xs text-themeTextH placeholder-themeText/30 focus:outline-none focus:border-themeAccent font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[9px] font-black uppercase tracking-widest text-themeText/60 mb-1.5 font-mono">Password Key</label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    placeholder="••••••••"
                    className="w-full bg-themeBg border border-themeBorder px-4 py-3 text-xs text-themeTextH placeholder-themeText/30 focus:outline-none focus:border-themeAccent font-mono"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full flex items-center justify-center gap-1.5 bg-themeAccent hover:bg-themeAccentHover text-white font-bold py-3 text-xs uppercase tracking-widest transition-colors font-mono mt-6"
                >
                  <span>{isRegister ? 'Start Journey' : 'Enter Dashboard'}</span>
                  <ArrowRight className="w-4 h-4 stroke-[3]" />
                </button>
              </form>

              {/* Switch View toggle */}
              <div className="pt-4 border-t border-themeBorder text-center">
                <button
                  onClick={() => setIsRegister(!isRegister)}
                  className="text-[10px] text-themeAccent hover:text-themeTextH font-black uppercase tracking-wider font-mono transition-colors"
                >
                  {isRegister ? 'Already registered? System login' : "New entity? Sign up"}
                </button>
              </div>
            </div>
          )}
        </div>

      </div>

      {/* Sandbox OAuth Modal */}
      {showSandboxModal && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fadeIn">
          <div className="bg-themeCard border border-themeBorder p-6 max-w-md w-full font-mono space-y-4 shadow-2xl relative">
            <button
              onClick={() => setShowSandboxModal(false)}
              className="absolute top-4 right-4 text-themeText hover:text-themeTextH text-xs uppercase font-bold"
            >
              [Cancel]
            </button>
            <div className="border-b border-themeBorder pb-3">
              <h3 className="text-[10px] font-black text-themeAccent uppercase tracking-widest">
                SYSTEM SANDBOX: {sandboxProvider.toUpperCase()} AUTHORIZATION
              </h3>
              <p className="text-[8px] text-themeText/50 uppercase mt-1">
                Backend offline. Creating local credentials for {sandboxProvider} link.
              </p>
            </div>
            <form onSubmit={handleSandboxSubmit} className="space-y-3">
              <div>
                <label className="block text-[8px] font-black uppercase text-themeText/60 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={sandboxName}
                  onChange={(e) => setSandboxName(e.target.value)}
                  className="w-full bg-themeBg border border-themeBorder px-3 py-2 text-xs text-themeTextH focus:outline-none focus:border-themeAccent font-mono"
                />
              </div>
              <div>
                <label className="block text-[8px] font-black uppercase text-themeText/60 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={sandboxEmail}
                  onChange={(e) => setSandboxEmail(e.target.value)}
                  className="w-full bg-themeBg border border-themeBorder px-3 py-2 text-xs text-themeTextH focus:outline-none focus:border-themeAccent font-mono"
                />
              </div>
              <div>
                <label className="block text-[8px] font-black uppercase text-themeText/60 mb-1">
                  Profile Avatar URL
                </label>
                <input
                  type="url"
                  value={sandboxAvatar}
                  onChange={(e) => setSandboxAvatar(e.target.value)}
                  placeholder="https://example.com/avatar.jpg"
                  className="w-full bg-themeBg border border-themeBorder px-3 py-2 text-xs text-themeTextH focus:outline-none focus:border-themeAccent font-mono"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-themeAccent hover:bg-themeAccentHover text-white font-bold py-2.5 text-xs uppercase tracking-widest transition-colors mt-4"
              >
                Authorize Sandbox Connection
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Home;
