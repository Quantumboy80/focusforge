/**
 * usePlan.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Custom hook for the daily plan. Handles:
 *  - Fetching today's plan on mount
 *  - Polling-free live updates via Socket.io 'plan:ready' event
 *  - Optimistic task completion (UI updates instantly, syncs in background)
 *  - Manual regeneration trigger
 */
 
import { useState, useEffect, useCallback, useRef } from 'react';
import api from '../services/api';
import { useSocket } from './useSocket';
 
export function usePlan() {
  const socket = useSocket();
 
  const [plan, setPlan]         = useState(null);
  const [status, setStatus]     = useState('idle');   // idle | loading | generating | ready | error
  const [error, setError]       = useState(null);
 
  // Track in-flight task completion calls to prevent double-clicks
  const pendingTasks = useRef(new Set());
 
  // ── Fetch today's plan ─────────────────────────────────────────────────────
  const fetchTodayPlan = useCallback(async () => {
    setStatus('loading');
    setError(null);
    try {
      const { data } = await api.get('/plans/today');
      if (data.status === 'generating') {
        setStatus('generating');
        // Plan will arrive via socket event — no polling needed
      } else {
        setPlan(data.plan);
        setStatus('ready');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load plan');
      setStatus('error');
    }
  }, []);
 
  useEffect(() => {
    fetchTodayPlan();
  }, [fetchTodayPlan]);
 
  // ── Socket.io — live plan arrival ──────────────────────────────────────────
  useEffect(() => {
    if (!socket) return;
 
    const handlePlanReady = (incomingPlan) => {
      console.log('📬 plan:ready received via socket');
      setPlan(incomingPlan);
      setStatus('ready');
    };
 
    socket.on('plan:ready', handlePlanReady);
    return () => socket.off('plan:ready', handlePlanReady);
  }, [socket]);
 
  // ── Mark task done (optimistic) ────────────────────────────────────────────
  const completeTask = useCallback(async (taskId, done) => {
    if (!plan || pendingTasks.current.has(taskId)) return;
    pendingTasks.current.add(taskId);
 
    // Optimistic update
    setPlan((prev) => {
      if (!prev) return prev;
      const tasks = prev.tasks.map((t) =>
        t._id === taskId ? { ...t, done } : t
      );
      const completionPct = Math.round(
        (tasks.filter((t) => t.done).length / tasks.length) * 100
      );
      return { ...prev, tasks, completionPct };
    });
 
    try {
      await api.patch(`/plans/${plan._id}/tasks/${taskId}`, { done });
    } catch (err) {
      // Revert on failure
      console.error('Task update failed, reverting:', err.message);
      setPlan((prev) => {
        if (!prev) return prev;
        const tasks = prev.tasks.map((t) =>
          t._id === taskId ? { ...t, done: !done } : t
        );
        const completionPct = Math.round(
          (tasks.filter((t) => t.done).length / tasks.length) * 100
        );
        return { ...prev, tasks, completionPct };
      });
    } finally {
      pendingTasks.current.delete(taskId);
    }
  }, [plan]);
 
  // ── Manual regeneration ────────────────────────────────────────────────────
  const regeneratePlan = useCallback(async () => {
    setStatus('generating');
    setPlan(null);
    setError(null);
    try {
      await api.post('/plans/generate');
      // Result arrives via socket plan:ready
    } catch (err) {
      setError(err.response?.data?.error || 'Regeneration failed');
      setStatus('error');
    }
  }, []);
 
  return {
    plan,
    status,          // use to show skeleton, spinner, or content
    error,
    completeTask,
    regeneratePlan,
    refetch: fetchTodayPlan,
  };
}
