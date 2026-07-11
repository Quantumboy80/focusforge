import { useState, useEffect } from 'react';

export const useStreak = () => {
  const [streakData, setStreakData] = useState({ currentStreak: 0, freezesLeft: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Mock API fetch
    const fetchStreak = async () => {
      try {
        setStreakData({ currentStreak: 5, freezesLeft: 2 });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchStreak();
  }, []);

  return { ...streakData, loading };
};
