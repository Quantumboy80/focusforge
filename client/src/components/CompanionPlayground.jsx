import React, { useState, useEffect, useRef } from 'react';
import { Flame } from 'lucide-react';

const PET_DATA = {
  pikachu: {
    name: 'Pikachu',
    gif: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/animated/25.gif',
    quotes: ['Pika-pika! You got this! ⚡', 'Pikachu is cheering for your code! 🎒', 'Pika! Remember to stretch! ⚡'],
    size: 48
  },
  eevee: {
    name: 'Eevee',
    gif: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/animated/133.gif',
    quotes: ['Eevee is keeping you company! ❤️', 'Eev-ee! Stay consistent! 🌟', 'Eevee believes in you! ✨'],
    size: 46
  },
  charmander: {
    name: 'Charmander',
    gif: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/animated/4.gif',
    quotes: ['Char! Let\'s burn through this milestone! 🔥', 'Charmander\'s tail is burning bright! 🔥', 'Char! Stay focus-locked! 💥'],
    size: 48
  },
  bulbasaur: {
    name: 'Bulbasaur',
    gif: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/animated/1.gif',
    quotes: ['Bulba! Stay calm and code steady! 🍃', 'Take a deep breath with Bulbasaur! 🍃', 'Bulba-saur! Leveling up! 🎒'],
    size: 44
  },
  squirtle: {
    name: 'Squirtle',
    gif: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/animated/7.gif',
    quotes: ['Squirtle says: stay hydrated! 💧', 'Squirt-squad focus mode! 💧', 'Squirtle is swimming through tasks! 🌊'],
    size: 46
  },
  gengar: {
    name: 'Gengar',
    gif: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/animated/94.gif',
    quotes: ['Geng-geng! Don\'t let distractions scare you! 👻', 'Shadow tagging the bugs! 👻', 'Gengar is haunting this session! 🎃'],
    size: 52
  }
};

function PetInstance({ petId, data }) {
  const [posX, setPosX] = useState(() => Math.random() * (window.innerWidth - 100) + 20);
  const [isFlipped, setIsFlipped] = useState(Math.random() > 0.5);
  const [isJumping, setIsJumping] = useState(false);
  const [speech, setSpeech] = useState('');
  const [hearts, setHearts] = useState([]); // Array of { id, offsetLeft }
  const speedRef = useRef(Math.random() * 0.8 + 0.4);

  useEffect(() => {
    let frameId;
    let currentX = posX;
    let isMovingRight = !isFlipped;

    const updatePhysics = () => {
      // 2% chance to switch direction randomly
      if (Math.random() < 0.01) {
        isMovingRight = !isMovingRight;
        setIsFlipped(!isMovingRight);
      }

      if (isMovingRight) {
        currentX += speedRef.current;
        if (currentX > window.innerWidth - data.size - 20) {
          isMovingRight = false;
          setIsFlipped(true);
        }
      } else {
        currentX -= speedRef.current;
        if (currentX < 20) {
          isMovingRight = true;
          setIsFlipped(false);
        }
      }

      setPosX(currentX);
      frameId = requestAnimationFrame(updatePhysics);
    };

    frameId = requestAnimationFrame(updatePhysics);

    // Random Speech bubble every 20-30 seconds
    const talkInterval = setInterval(() => {
      if (Math.random() < 0.3) {
        const randomQuote = data.quotes[Math.floor(Math.random() * data.quotes.length)];
        setSpeech(randomQuote);
        setTimeout(() => setSpeech(''), 4000);
      }
    }, 15000);

    return () => {
      cancelAnimationFrame(frameId);
      clearInterval(talkInterval);
    };
  }, [data, isFlipped]);

  const handlePetInteraction = () => {
    // Jump animation
    setIsJumping(true);
    setTimeout(() => setIsJumping(false), 500);

    // Add heart particle
    const newHeart = { id: Date.now(), offsetLeft: Math.random() * 20 - 10 };
    setHearts(prev => [...prev, newHeart]);
    setTimeout(() => {
      setHearts(prev => prev.filter(h => h.id !== newHeart.id));
    }, 1200);

    // Trigger speak bubble
    const randomQuote = data.quotes[Math.floor(Math.random() * data.quotes.length)];
    setSpeech(randomQuote);
    setTimeout(() => setSpeech(''), 4000);
  };

  return (
    <div
      onClick={handlePetInteraction}
      className="fixed bottom-1 cursor-pointer select-none transition-transform duration-500 z-50 group"
      style={{
        left: `${posX}px`,
        width: `${data.size}px`,
        height: `${data.size}px`,
        transform: `${isFlipped ? 'scaleX(-1)' : 'scaleX(1)'}`
      }}
    >
      {/* Speech bubble */}
      {speech && (
        <div 
          className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 bg-themeCard border border-themeBorder text-[9px] font-bold text-themeTextH px-2.5 py-1.5 whitespace-nowrap shadow-md uppercase tracking-wider font-mono"
          style={{ transform: `scaleX(${isFlipped ? -1 : 1}) translate(-50%, 0)`, left: '50%', transformOrigin: 'bottom center' }}
        >
          {speech}
          <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-x-4 border-x-transparent border-t-4 border-t-themeBorder" />
        </div>
      )}

      {/* Floating Hearts */}
      {hearts.map(heart => (
        <div
          key={heart.id}
          className="absolute -top-6 left-1/2 text-themeTextH text-xs animate-[heartFloat_1.2s_ease-out_forwards]"
          style={{ 
            left: `calc(50% + ${heart.offsetLeft}px)`,
            transform: `scaleX(${isFlipped ? -1 : 1})`
          }}
        >
          ♥
        </div>
      ))}

      {/* Pet Animated Gif */}
      <img
        src={data.gif}
        alt={data.name}
        className={`w-full h-full object-contain pointer-events-none ${isJumping ? 'animate-[petJump_0.5s_ease-out]' : ''}`}
        style={{ imageRendering: 'pixelated' }}
      />
    </div>
  );
}

function CompanionPlayground() {
  const [selectedPets, setSelectedPets] = useState(() => {
    try {
      const saved = localStorage.getItem('studyCompanions');
      return saved ? JSON.parse(saved) : ['pikachu']; // default to Pikachu
    } catch {
      return ['pikachu'];
    }
  });

  useEffect(() => {
    // Custom storage listener to sync settings instantly
    const handleSync = () => {
      try {
        const saved = localStorage.getItem('studyCompanions');
        setSelectedPets(saved ? JSON.parse(saved) : []);
      } catch (err) {
        console.warn('Failed to parse studyCompanions', err);
      }
    };

    window.addEventListener('storage', handleSync);
    window.addEventListener('companion-change', handleSync);

    return () => {
      window.removeEventListener('storage', handleSync);
      window.removeEventListener('companion-change', handleSync);
    };
  }, []);

  return (
    <>
      {selectedPets.map(petId => {
        const data = PET_DATA[petId];
        if (!data) return null;
        return <PetInstance key={petId} petId={petId} data={data} />;
      })}
    </>
  );
}

export { PET_DATA };
export default CompanionPlayground;
