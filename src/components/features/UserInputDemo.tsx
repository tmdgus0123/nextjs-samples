'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radioGroup';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';

const formSchema = z.object({
  name: z.string().min(2, '이름은 2자 이상 입력하세요.'),
  email: z.email('유효한 이메일 형식을 입력하세요.'),
  role: z.string().min(1, '직무를 선택하세요.'),
  contactMethod: z.enum(['email', 'phone', 'slack'], {
    error: '선호 연락 수단을 선택하세요.',
  }),
  message: z.string().min(10, '메시지는 10자 이상 입력하세요.'),
  allowMarketing: z.boolean(),
  agreeTerms: z.boolean().refine((value) => value, '필수 약관에 동의해야 제출할 수 있습니다.'),
});

type UserFormValues = z.infer<typeof formSchema>;

/**
 * Renders the user input form demo with live preview state.
 * @returns Form playground section.
 */
const UserInputDemo = () => {
  const [submitMessage, setSubmitMessage] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isSubmitting },
  } = useForm<UserFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      email: '',
      role: '',
      contactMethod: 'email',
      message: '',
      allowMarketing: false,
      agreeTerms: false,
    },
  });

  const values = useWatch({ control });

  /**
   * Handles validated form submission.
   * @param data Form payload after schema validation.
   */
  const onSubmit = (data: UserFormValues) => {
    setSubmitMessage(`${data.name}님의 요청이 제출되었습니다.`);
  };

  const summary = {
    name: values.name || '-',
    email: values.email || '-',
    role: values.role || '-',
    contactMethod: values.contactMethod || '-',
    messageLength: values.message?.length ?? 0,
    marketing: values.allowMarketing ? '동의' : '미동의',
    terms: values.agreeTerms ? '동의' : '미동의',
  };

  return (
    <section className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white/90 p-6 shadow-xl shadow-slate-200 backdrop-blur-sm md:p-8">
      <div className="pointer-events-none absolute -top-24 -right-16 h-64 w-64 rounded-full bg-sky-200/40 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-emerald-200/40 blur-3xl" />

      <div className="relative grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <form className="space-y-5" onSubmit={handleSubmit(onSubmit)}>
          <div>
            <p className="inline-flex rounded-full bg-sky-100 px-3 py-1 text-xs font-semibold tracking-wide text-sky-700">
              UI Playground
            </p>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">
              사용자 입력 컴포넌트 데모
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Radix UI 기반 shadcn/ui 스타일 컴포넌트와 Tailwind 유틸리티로 구성된 입력 폼입니다.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2 md:col-span-1">
              <Label htmlFor="name">이름</Label>
              <Input id="name" placeholder="홍길동" {...register('name')} />
              {errors.name && (
                <p className="text-xs font-medium text-rose-600">{errors.name.message}</p>
              )}
            </div>

            <div className="space-y-2 md:col-span-1">
              <Label htmlFor="email">이메일</Label>
              <Input id="email" type="email" placeholder="you@example.com" {...register('email')} />
              {errors.email && (
                <p className="text-xs font-medium text-rose-600">{errors.email.message}</p>
              )}
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label>직무</Label>
              <Controller
                control={control}
                name="role"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger>
                      <SelectValue placeholder="직무를 선택하세요" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectLabel>Product Team</SelectLabel>
                        <SelectItem value="frontend">Frontend Engineer</SelectItem>
                        <SelectItem value="backend">Backend Engineer</SelectItem>
                        <SelectItem value="product-designer">Product Designer</SelectItem>
                        <SelectItem value="pm">Product Manager</SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.role && (
                <p className="text-xs font-medium text-rose-600">{errors.role.message}</p>
              )}
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label>선호 연락 수단</Label>
              <Controller
                control={control}
                name="contactMethod"
                render={({ field }) => (
                  <RadioGroup
                    className="grid grid-cols-1 gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3 sm:grid-cols-3"
                    value={field.value}
                    onValueChange={field.onChange}
                  >
                    <label className="flex items-center gap-2 text-sm text-slate-700">
                      <RadioGroupItem value="email" id="contact-email" />
                      이메일
                    </label>
                    <label className="flex items-center gap-2 text-sm text-slate-700">
                      <RadioGroupItem value="phone" id="contact-phone" />
                      전화
                    </label>
                    <label className="flex items-center gap-2 text-sm text-slate-700">
                      <RadioGroupItem value="slack" id="contact-slack" />
                      Slack
                    </label>
                  </RadioGroup>
                )}
              />
              {errors.contactMethod && (
                <p className="text-xs font-medium text-rose-600">{errors.contactMethod.message}</p>
              )}
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="message">메시지</Label>
              <Textarea
                id="message"
                placeholder="문의 내용을 입력하세요"
                {...register('message')}
              />
              {errors.message && (
                <p className="text-xs font-medium text-rose-600">{errors.message.message}</p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-4 rounded-lg border border-slate-200 bg-slate-50 p-3 md:col-span-2">
              <Controller
                control={control}
                name="allowMarketing"
                render={({ field }) => (
                  <label className="flex items-center gap-3">
                    <Switch checked={field.value} onCheckedChange={field.onChange} id="marketing" />
                    <span className="text-sm text-slate-700">마케팅 정보 수신 허용</span>
                  </label>
                )}
              />

              <Controller
                control={control}
                name="agreeTerms"
                render={({ field }) => (
                  <label className="flex items-center gap-2">
                    <Checkbox
                      id="terms"
                      checked={field.value}
                      onCheckedChange={(checked) => field.onChange(checked === true)}
                    />
                    <span className="text-sm text-slate-700">필수 약관 동의</span>
                  </label>
                )}
              />
            </div>
            {errors.agreeTerms && (
              <p className="text-xs font-medium text-rose-600 md:col-span-2">
                {errors.agreeTerms.message}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3 md:col-span-2">
              <Button type="submit" disabled={isSubmitting}>
                제출하기
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  reset();
                  setSubmitMessage('');
                }}
              >
                초기화
              </Button>
              {submitMessage && (
                <p className="text-sm font-medium text-emerald-700">{submitMessage}</p>
              )}
            </div>
          </div>
        </form>

        <aside className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
          <h3 className="text-base font-semibold text-slate-900">실시간 입력 상태</h3>
          <dl className="mt-4 space-y-3 text-sm text-slate-700">
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-2">
              <dt className="font-medium text-slate-500">이름</dt>
              <dd className="text-right font-semibold">{summary.name}</dd>
            </div>
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-2">
              <dt className="font-medium text-slate-500">이메일</dt>
              <dd className="text-right font-semibold">{summary.email}</dd>
            </div>
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-2">
              <dt className="font-medium text-slate-500">직무</dt>
              <dd className="text-right font-semibold">{summary.role}</dd>
            </div>
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-2">
              <dt className="font-medium text-slate-500">선호 연락</dt>
              <dd className="text-right font-semibold">{summary.contactMethod}</dd>
            </div>
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-2">
              <dt className="font-medium text-slate-500">메시지 길이</dt>
              <dd className="text-right font-semibold">{summary.messageLength}자</dd>
            </div>
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-2">
              <dt className="font-medium text-slate-500">약관 동의</dt>
              <dd className="text-right font-semibold">{summary.terms}</dd>
            </div>
            <div className="flex items-start justify-between gap-3">
              <dt className="font-medium text-slate-500">마케팅 동의</dt>
              <dd className="text-right font-semibold">{summary.marketing}</dd>
            </div>
          </dl>
        </aside>
      </div>
    </section>
  );
};

export default UserInputDemo;
