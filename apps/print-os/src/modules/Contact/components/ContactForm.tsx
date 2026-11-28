'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { ArrowUpRight, CheckCircle2, Loader2 } from 'lucide-react';
import { analytics } from '@/lib/analytics';
import { cn } from '@/lib/utils';

import { ContactInput, ContactTextarea } from './ContactInput';
import { emailService } from '@/services';

const contactSchema = yup.object({
  fullName: yup
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .required('Full name is required'),
  email: yup
    .string()
    .trim()
    .email('Please enter a valid email address')
    .required('Email address is required'),
  message: yup
    .string()
    .trim()
    .min(10, 'Message must be at least 10 characters')
    .required('Message is required'),
});

type ContactFormData = yup.InferType<typeof contactSchema>;

export function ContactForm({ className }: { className?: string } = {}) {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormData>({
    resolver: yupResolver(contactSchema),
    defaultValues: {
      fullName: '',
      email: '',
      message: '',
    },
  });

  const onSubmit = async (data: ContactFormData) => {
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      await emailService.sendContactEmail(data);
      analytics.trackContactSubmit();
      setIsSubmitted(true);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Something went wrong. Please try again.';
      setSubmitError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setIsSubmitted(false);
    setSubmitError(null);
    reset();
  };

  return (
    <div
      className={cn(
        'relative flex min-h-130 w-full items-center justify-center overflow-hidden rounded-3xl border border-neutral-800/80 p-4 sm:p-8 lg:p-10 shadow-xl',
        className,
      )}
    >
      {/* Scenic Nature Background */}
      <div className="absolute inset-0 select-none pointer-events-none">
        <Image
          src="/home/cta/image.webp"
          alt="Contact background landscape"
          fill
          priority
          quality={95}
          className="object-cover object-center "
        />
        {/* Dark overlay */}
        <div className="absolute inset-0 bg-black/20 backdrop-blur-[2px]" />
      </div>

      {/* Floating Dark Form Card */}
      <div className="relative z-10 w-full max-w-md rounded-3xl bg-neutral-950/85 sm:bg-neutral-900/90 border border-neutral-800/90 p-6 sm:p-8 shadow-2xl backdrop-blur-xl">
        {isSubmitted ? (
          <div className="flex min-h-85 flex-col items-center justify-center text-center">
            <div className="flex size-14 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <CheckCircle2 className="size-7" />
            </div>
            <h3 className="mt-4 font-remark text-2xl font-normal text-white">Message Sent!</h3>
            <p className="mt-2 text-xs sm:text-sm text-neutral-400">
              Thank you for reaching out. We will get back to you within 24 business hours.
            </p>
            <button
              type="button"
              onClick={handleReset}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-neutral-800 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white border border-neutral-700 hover:bg-neutral-700 active:scale-95 transition-all duration-200"
            >
              Send another note
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="flex flex-col gap-1.5 sm:gap-2"
            noValidate
          >
            {/* Full Name */}
            <ContactInput
              id="fullName"
              label="Full name"
              placeholder="John Doe"
              error={errors.fullName?.message}
              {...register('fullName')}
            />

            {/* Email Address */}
            <ContactInput
              id="email"
              type="email"
              label="Email address"
              placeholder="john@company.com"
              error={errors.email?.message}
              {...register('email')}
            />

            {/* Message */}
            <ContactTextarea
              id="message"
              label="Message"
              placeholder="Tell us about your technical project requirements..."
              error={errors.message?.message}
              {...register('message')}
            />

            {/* Error Message */}
            {submitError && (
              <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2 text-xs text-red-400">
                {submitError}
              </div>
            )}

            {/* Submit Button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="group inline-flex items-center gap-3 rounded-full bg-neutral-950 border border-neutral-700/80 py-1.5 pl-5 pr-2 text-xs uppercase tracking-wider text-white shadow-md transition-all duration-200 hover:bg-neutral-800 hover:border-neutral-600 active:scale-95 disabled:pointer-events-none disabled:opacity-70 cursor-pointer"
              >
                <span>{isSubmitting ? 'SUBMITTING...' : 'SUBMIT'}</span>
                <span className="flex size-7 items-center justify-center rounded-full bg-white text-neutral-950 transition-transform duration-200 group-hover:rotate-45">
                  {isSubmitting ? (
                    <Loader2 className="size-3.5 animate-spin text-neutral-950" />
                  ) : (
                    <ArrowUpRight className="size-4 stroke-[2.5]" />
                  )}
                </span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default ContactForm;
