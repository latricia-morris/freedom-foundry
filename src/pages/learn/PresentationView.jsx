import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Lock } from 'lucide-react';
import { LearnSpinner } from '@/components/learn/LearnState';
import { learnApi } from '@/lib/learn';

const EXIT = 'fixed left-4 top-4 z-50 inline-flex items-center gap-2 rounded-md border border-border/60 bg-background/80 px-3 py-2 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground backdrop-blur transition-colors hover:text-foreground';

/**
 * Full-window presentation: the offering's embedded source fills the viewport
 * with no app chrome. The learner API decides whether it is shown at all.
 */
export default function PresentationView() {
  const { offeringId } = useParams();
  const [offering, setOffering] = useState(null);
  const [state, setState] = useState('loading');

  useEffect(() => {
    learnApi('offering', { offering_id: offeringId })
      .then((res) => {
        setOffering(res.offering);
        if (!res.offering?.has_access) setState('locked');
        else if (!res.offering.embed_code) setState('empty');
        else setState('ready');
      })
      .catch((e) => setState(e.response?.status === 403 ? 'locked' : 'missing'));
  }, [offeringId]);

  if (state === 'loading') return <LearnSpinner />;

  if (state === 'ready') {
    return (
      <div className="fixed inset-0 bg-background">
        <iframe src={offering.embed_code} title={offering.title} className="h-full w-full border-0" allow="fullscreen" />
        <Link to={`/learn/${offeringId}`} className={EXIT}>
          <ArrowLeft className="h-3.5 w-3.5" /> Exit
        </Link>
      </div>
    );
  }

  const message =
    state === 'locked'
      ? 'This presentation opens once you have access.'
      : state === 'empty'
        ? 'This presentation has no slides attached yet.'
        : 'This presentation is not available.';

  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <div className="max-w-md text-center">
        <Lock className="mx-auto h-6 w-6 text-muted-foreground" strokeWidth={1.5} />
        <p className="mt-4 text-sm text-muted-foreground">{message}</p>
        <Link to={state === 'missing' ? '/learn' : `/learn/${offeringId}`} className="btn-forge mt-6 inline-flex items-center gap-2 rounded-md px-5 py-3 text-xs font-semibold uppercase tracking-widest">
          <ArrowLeft className="h-4 w-4" /> {state === 'missing' ? 'The Academy' : 'Back to the course'}
        </Link>
      </div>
    </div>
  );
}