import React, { useEffect, useRef, useState } from 'react';
import Exercise from './Exercise';
import { MODULE_WORKBOOKS, moduleNumber } from '@/lib/moduleWorkbooks';
import { learnApi } from '@/lib/learn';

/**
 * A module's workbook. Answers save as they are typed, one private record per
 * member per module, and stay editable when the page is opened again.
 */
export default function ModuleWorkbook({ offeringId, moduleId, moduleTitle, offeringTitle, moduleOneId }) {
  const enabled = /command the room/i.test(offeringTitle || '');
  const exercises = enabled ? MODULE_WORKBOOKS[moduleNumber(moduleTitle)] : null;
  const [answers, setAnswers] = useState(null);
  const [status, setStatus] = useState('saved');
  const answersRef = useRef({});
  const pendingRef = useRef(false);
  const timer = useRef(null);

  useEffect(() => {
    if (!moduleId || !exercises) return undefined;
    let current = true;
    learnApi('moduleWorkbook', { offering_id: offeringId, module_id: moduleId })
      .then((res) => {
        if (!current) return;
        const saved = res?.answers && typeof res.answers === 'object' ? res.answers : {};
        answersRef.current = saved;
        setAnswers(saved);
      })
      .catch(() => { if (current) setAnswers({}); });
    return () => { current = false; };
  }, [offeringId, moduleId, exercises]);

  // Module 7's story finder shows the member's own Module 1 wins to add from.
  const needsWins = !!exercises && exercises.some((ex) => ex.showWins);
  const [wins, setWins] = useState([]);
  useEffect(() => {
    if (!needsWins || !moduleOneId) return;
    learnApi('moduleWorkbook', { offering_id: offeringId, module_id: moduleOneId })
      .then((res) => {
        const saved = res?.answers || {};
        setWins(['m1.win1', 'm1.win2', 'm1.win3'].map((key) => saved[key]).filter(Boolean));
      })
      .catch(() => setWins([]));
  }, [needsWins, moduleOneId, offeringId]);

  const save = () => {
    pendingRef.current = false;
    learnApi('saveModuleAnswers', { offering_id: offeringId, module_id: moduleId, answers: answersRef.current })
      .then(() => setStatus('saved'))
      .catch(() => setStatus('error'));
  };

  // A last edit made just before leaving the page is still saved.
  useEffect(() => () => {
    clearTimeout(timer.current);
    if (pendingRef.current) save();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (!exercises) return null;

  const change = (key, value) => {
    const next = { ...answersRef.current, [key]: value };
    answersRef.current = next;
    pendingRef.current = true;
    setAnswers(next);
    setStatus('saving');
    clearTimeout(timer.current);
    timer.current = setTimeout(save, 800);
  };

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-border pb-4">
        <div className="min-w-0">
          <p className="text-[10px] uppercase tracking-[0.3em] text-primary">Workbook</p>
          <h2 className="mt-2 font-heading text-3xl font-light leading-tight text-foreground">{moduleTitle}</h2>
        </div>
        <p aria-live="polite" className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          {status === 'saving' ? 'Saving…' : status === 'error' ? 'Not saved' : 'Saved'}
        </p>
      </div>
      {answers === null ? (
        <div className="flex justify-center py-10"><div className="h-6 w-6 animate-spin rounded-full border-2 border-border border-t-primary" /></div>
      ) : (
        <div className="mt-6 space-y-6">
          {exercises.map((exercise) => (
            <Exercise key={exercise.id} exercise={exercise} answers={answers} onChange={change} wins={wins} />
          ))}
        </div>
      )}
    </section>
  );
}