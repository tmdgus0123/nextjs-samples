'use client';

import { BarChart3, Bell, Gauge, RotateCcw, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { useZustandDemoStore } from '@/stores/useZustandDemoStore';
import PageHero from '../ui/PageHero';

const moodLabels = {
  focus: 'Focus Mode',
  flow: 'Flow State',
  break: 'Break Time',
} as const;

/**
 * Renders the Zustand state management demo UI.
 * @returns Interactive cards bound to a shared Zustand store.
 */
const ZustandShowcase = () => {
  const {
    count,
    step,
    mood,
    notificationsEnabled,
    history,
    increase,
    decrease,
    setStep,
    setMood,
    toggleNotifications,
    reset,
  } = useZustandDemoStore();

  return (
    <section className="space-y-6">
      <PageHero
        badgeIcon={<Sparkles size={16} />}
        badgeText="Zustand Playground"
        title="Zustand Demo"
        description={
          <>
            하나의 store를 여러 UI 블록이 동시에 구독하도록 구성했습니다. 버튼, 입력, 선택
            컴포넌트가 모두 같은 전역 상태를 즉시 공유합니다.
          </>
        }
      />

      <div className="grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="grid gap-5">
          <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-slate-500">Shared Counter</p>
                <div className="mt-3 flex items-end gap-3">
                  <strong className="text-5xl font-black tracking-tight text-slate-900">
                    {count}
                  </strong>
                  <span className="mb-1 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                    step {step}
                  </span>
                </div>
              </div>
              <div className="rounded-2xl bg-sky-50 p-3 text-sky-700">
                <Gauge className="h-6 w-6" />
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <Button onClick={decrease} variant="secondary">
                감소
              </Button>
              <Button onClick={increase}>증가</Button>
              <Button onClick={reset} variant="ghost">
                <RotateCcw className="mr-2 h-4 w-4" />
                초기화
              </Button>
            </div>
          </article>

          <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">Store Controls</h2>
                <p className="mt-1 text-sm text-slate-600">
                  입력값을 바꾸면 다른 카드가 즉시 같은 상태를 반영합니다.
                </p>
              </div>
              <div className="rounded-2xl bg-emerald-50 p-3 text-emerald-700">
                <BarChart3 className="h-6 w-6" />
              </div>
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="zustand-step">증감 폭</Label>
                <Input
                  id="zustand-step"
                  type="number"
                  min={1}
                  value={step}
                  onChange={(event) => setStep(Number(event.target.value))}
                />
              </div>

              <div className="space-y-2">
                <Label>현재 모드</Label>
                <Select
                  value={mood}
                  onValueChange={(value) => setMood(value as keyof typeof moodLabels)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="모드를 선택하세요" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="focus">Focus Mode</SelectItem>
                    <SelectItem value="flow">Flow State</SelectItem>
                    <SelectItem value="break">Break Time</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
              <div>
                <p className="text-sm font-semibold text-slate-900">알림 동기화</p>
                <p className="text-xs text-slate-500">이 값도 동일 store에서 공유됩니다.</p>
              </div>
              <div className="flex items-center gap-3">
                <Bell className="h-4 w-4 text-slate-500" />
                <Switch checked={notificationsEnabled} onCheckedChange={toggleNotifications} />
              </div>
            </div>
          </article>
        </div>

        <aside className="rounded-3xl border border-slate-200 bg-slate-900 p-6 text-white shadow-sm">
          <h2 className="text-lg font-semibold">Live Snapshot</h2>
          <p className="mt-1 text-sm text-slate-300">
            현재 store 상태와 최근 액션 이력을 한눈에 확인합니다.
          </p>

          <dl className="mt-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <dt className="text-sm text-slate-400">count</dt>
              <dd className="text-sm font-semibold">{count}</dd>
            </div>
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <dt className="text-sm text-slate-400">step</dt>
              <dd className="text-sm font-semibold">{step}</dd>
            </div>
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <dt className="text-sm text-slate-400">mood</dt>
              <dd className="text-sm font-semibold">{moodLabels[mood]}</dd>
            </div>
            <div className="flex items-center justify-between pb-1">
              <dt className="text-sm text-slate-400">notifications</dt>
              <dd className="text-sm font-semibold">
                {notificationsEnabled ? 'enabled' : 'disabled'}
              </dd>
            </div>
          </dl>

          <div className="mt-8 rounded-2xl bg-white/5 p-4">
            <p className="text-sm font-semibold text-white">Recent Actions</p>
            <ul className="mt-3 space-y-2">
              {history.map((entry, index) => (
                <li
                  key={entry + index}
                  className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-200"
                >
                  {entry}
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </section>
  );
};

export default ZustandShowcase;
