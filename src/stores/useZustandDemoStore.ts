'use client';

import { create } from 'zustand';

type Mood = 'focus' | 'flow' | 'break';

type ZustandDemoState = {
  count: number;
  step: number;
  mood: Mood;
  notificationsEnabled: boolean;
  history: string[];
  increase: () => void;
  decrease: () => void;
  setStep: (step: number) => void;
  setMood: (mood: Mood) => void;
  toggleNotifications: () => void;
  reset: () => void;
};

/**
 * Prepends a history message and truncates the list to 4 items.
 * @param history Current history messages.
 * @param entry New message to add.
 * @returns Updated history list.
 */
const appendHistory = (history: string[], entry: string) => {
  return [entry, ...history].slice(0, 4);
};

/**
 * Demo zustand store for counter, mood, and notification state.
 * @param set Zustand setter function.
 * @param get Zustand getter function.
 * @returns Zustand state shape with actions.
 */
export const useZustandDemoStore = create<ZustandDemoState>((set, get) => ({
  count: 12,
  step: 3,
  mood: 'focus',
  notificationsEnabled: true,
  history: ['Store initialized'],
  increase: () => {
    const { count, step, history } = get();
    const nextCount = count + step;

    set({
      count: nextCount,
      history: appendHistory(history, `Increased by ${step} to ${nextCount}`),
    });
  },
  decrease: () => {
    const { count, step, history } = get();
    const nextCount = count - step;

    set({
      count: nextCount,
      history: appendHistory(history, `Decreased by ${step} to ${nextCount}`),
    });
  },
  setStep: (step) => {
    const safeStep = Number.isFinite(step) && step > 0 ? step : 1;
    const { history } = get();

    set({
      step: safeStep,
      history: appendHistory(history, `Step changed to ${safeStep}`),
    });
  },
  setMood: (mood) => {
    const { history } = get();

    set({
      mood,
      history: appendHistory(history, `Mood switched to ${mood}`),
    });
  },
  toggleNotifications: () => {
    const { notificationsEnabled, history } = get();
    const nextValue = !notificationsEnabled;

    set({
      notificationsEnabled: nextValue,
      history: appendHistory(history, `Notifications ${nextValue ? 'enabled' : 'disabled'}`),
    });
  },
  reset: () => {
    set({
      count: 12,
      step: 3,
      mood: 'focus',
      notificationsEnabled: true,
      history: ['Store reset to defaults'],
    });
  },
}));
