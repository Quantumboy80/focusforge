import { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import LoginExperience from '../components/LoginExperience';

function Home({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isRegister, setIsRegister] = useState(false);
  const [loadingMsg, setLoadingMsg] = useState('');
  const [landingTheme, setLandingTheme] = useState(() => localStorage.getItem('theme') || 'dark');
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
  const toggleLandingTheme = (requestedTheme) => {
    const nextTheme = requestedTheme || (landingTheme === 'light' ? 'dark' : 'light');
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
    <LoginExperience
      heroRef={heroRef}
      landingTheme={landingTheme}
      toggleLandingTheme={toggleLandingTheme}
      loadingMsg={loadingMsg}
      isRegister={isRegister}
      setIsRegister={setIsRegister}
      email={email}
      setEmail={setEmail}
      password={password}
      setPassword={setPassword}
      name={name}
      setName={setName}
      handleSubmit={handleSubmit}
      handleOAuthLogin={handleOAuthLogin}
      showSandboxModal={showSandboxModal}
      setShowSandboxModal={setShowSandboxModal}
      sandboxProvider={sandboxProvider}
      sandboxEmail={sandboxEmail}
      setSandboxEmail={setSandboxEmail}
      sandboxName={sandboxName}
      setSandboxName={setSandboxName}
      sandboxAvatar={sandboxAvatar}
      setSandboxAvatar={setSandboxAvatar}
      handleSandboxSubmit={handleSandboxSubmit}
    />
  );
}

export default Home;
