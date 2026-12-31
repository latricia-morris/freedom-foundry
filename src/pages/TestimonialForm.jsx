import React from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import TestimonialForm from '@/components/testimonials/TestimonialForm';

/**
 * The review form, behind a login. Someone arriving from an email while signed
 * out is sent to sign in and comes straight back here, item still chosen.
 */
export default function TestimonialFormPage() {
  const { isLoadingAuth, isAuthenticated } = useAuth();
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const itemType = params.get('item_type') === 'service' ? 'service' : 'course';
  const itemId = params.get('item_id') || '';

  if (isLoadingAuth) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-border border-t-primary" />
      </div>
    );
  }

  if (!isAuthenticated) {
    const returnTo = `${location.pathname}${location.search}`;
    return <Navigate to={`/login?returnTo=${encodeURIComponent(returnTo)}`} replace />;
  }

  return (
    <div className="mx-auto max-w-2xl px-5 py-10 sm:px-8 sm:py-14">
      <Link to="/dashboard" className="mb-8 inline-flex items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> Back
      </Link>
      <p className="text-[10px] uppercase tracking-[0.3em] text-primary">A favor, if you have a minute</p>
      <h1 className="mt-3 font-heading text-4xl font-light leading-tight text-foreground sm:text-5xl">
        Tell me what you found inside.
      </h1>
      <p className="mt-4 text-base leading-relaxed text-muted-foreground">
        A couple of honest sentences. Not a polished pitch, not a rave review. Just what actually helped, and what did not.
      </p>
      <div className="mt-8">
        <TestimonialForm initialType={itemType} initialId={itemId} />
      </div>
    </div>
  );
}