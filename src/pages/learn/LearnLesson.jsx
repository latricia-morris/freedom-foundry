import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import ProtectedContent from '@/components/learn/ProtectedContent';
import SummaryMarkdown from '@/components/learn/SummaryMarkdown';
import Worksheet from '@/components/learn/Worksheet';
import ModuleWorkbook from '@/components/workbook/ModuleWorkbook';
import { EmbedBlock, ListenBlock, ResourceList, VideoBlock } from '@/components/learn/MediaBlocks';
import RecommendedResources from '@/components/learn/RecommendedResources';
import { LearnMissing, LearnSpinner } from '@/components/learn/LearnState';
import { learnApi } from '@/lib/learn';

const NAV_BTN = 'inline-flex items-center gap-2 rounded-md border border-border px-4 py-2.5 text-xs font-semibold uppercase tracking-widest text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground';

/** The reader and player for one lesson or chapter. */
export default function LearnLesson() {
  const { offeringId, lessonId } = useParams();
  const navigate = useNavigate();
  const [outline, setOutline] = useState(null);
  const [lesson, setLesson] = useState(null);
  const [state, setState] = useState('loading');

  useEffect(() => {
    learnApi('offering', { offering_id: offeringId }).then(setOutline).catch(() => setState('missing'));
  }, [offeringId]);

  useEffect(() => {
    setLesson(null);
    setState('loading');
    window.scrollTo(0, 0);
    learnApi('lesson', { offering_id: offeringId, lesson_id: lessonId })
      .then((res) => { setLesson(res.lesson); setState('ready'); })
      .catch((e) => setState(e.response?.status === 403 ? 'locked' : e.response?.status === 404 ? 'missing' : 'error'));
  }, [offeringId, lessonId]);

  if (state === 'locked') return <LearnMissing notFound={false} message="You do not have access to this yet." />;
  if (state === 'missing') return <LearnMissing message="This lesson is not available." />;
  if (state === 'error') return <LearnMissing notFound={false} message="This could not be loaded. Please try again." />;
  if (!lesson || !outline) return <LearnSpinner />;

  const all = outline.groups.flatMap((g) => g.lessons);
  const idx = all.findIndex((l) => l.id === lessonId);
  const prev = all[idx - 1];
  const next = all[idx + 1];
  const go = (l) => navigate(`/learn/${offeringId}/${l.id}`);
  const audioSrc = lesson.audio.src || lesson.audio.url;
  const moduleOneId = outline.groups.find((g) => /module\s*1\b/i.test(g.title || ''))?.id || '';

  const toggleComplete = async () => {
    const completed = !lesson.completed;
    setLesson({ ...lesson, completed });
    setOutline({ ...outline, groups: outline.groups.map((g) => ({ ...g, lessons: g.lessons.map((l) => (l.id === lessonId ? { ...l, completed } : l)) })) });
    await learnApi('complete', { offering_id: offeringId, lesson_id: lessonId, completed });
  };

  return (
    <div className="mx-auto max-w-3xl animate-fade-in pb-12">
      <Link to={`/learn/${offeringId}`} className="mb-6 inline-flex min-w-0 items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4 flex-shrink-0" /> <span className="truncate">{outline.offering.title}</span>
      </Link>

      <ProtectedContent className="space-y-10">
        <header className="text-center">
          {(lesson.module_title || outline.offering.author) && (
            <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">{lesson.module_title || outline.offering.author}</p>
          )}
          <h1 className="mt-3 font-heading text-4xl font-light leading-tight text-foreground sm:text-5xl">{lesson.title}</h1>
          {lesson.subtitle && <p className="molten-text mt-4 text-xs font-semibold uppercase tracking-[0.25em]">{lesson.subtitle}</p>}
          {lesson.status === 'draft' && <p className="mt-3 text-[10px] uppercase tracking-widest text-muted-foreground">Draft · only admins can see this</p>}
        </header>
        {lesson.coming_soon ? (
          <p className="rounded-xl border border-border bg-card p-6 text-sm text-muted-foreground">
            This lesson is coming soon.
          </p>
        ) : (
          <>
            <VideoBlock video={lesson.video} poster={lesson.poster} />
            {(audioSrc || lesson.transcript || lesson.module_references) && (
              <ListenBlock src={audioSrc} transcript={lesson.transcript} references={lesson.module_references} />
            )}
            {(lesson.body || lesson.module_recommended) && (
              <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start">
                <div className="order-2 min-w-0 lg:order-1">
                  {lesson.body && <SummaryMarkdown content={lesson.body} />}
                </div>
                {lesson.module_recommended && (
                  <div className="order-1 lg:order-2">
                    <RecommendedResources content={lesson.module_recommended} />
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </ProtectedContent>

      <div className="mt-12 space-y-10">
        {!lesson.coming_soon && lesson.module_id && (
          <ModuleWorkbook
            offeringId={offeringId}
            moduleId={lesson.module_id}
            moduleTitle={lesson.module_title}
            offeringTitle={outline.offering.title}
            moduleOneId={moduleOneId}
          />
        )}
        <EmbedBlock code={lesson.embed_code} />
        {lesson.worksheet && <Worksheet worksheet={lesson.worksheet} initialAnswers={lesson.answers} offeringId={offeringId} lessonId={lessonId} />}
        <ResourceList title="Resources" items={lesson.resources} />
        <ResourceList title={`${lesson.module_title || 'Module'} resources`} items={lesson.module_resources} />
      </div>

      <footer className="mt-12 space-y-6 border-t border-border pt-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
        {prev ? <button type="button" onClick={() => go(prev)} className={NAV_BTN}><ArrowLeft className="h-4 w-4" /> Previous</button> : <span />}
        <button type="button" onClick={toggleComplete} aria-pressed={lesson.completed}
          className={lesson.completed ? `${NAV_BTN} border-primary/50 text-foreground` : 'btn-forge inline-flex items-center gap-2 rounded-md px-5 py-2.5 text-xs font-semibold uppercase tracking-widest'}>
          <Check className="h-4 w-4" /> {lesson.completed ? 'Completed' : 'Mark complete'}
        </button>
        {next ? <button type="button" onClick={() => go(next)} className={NAV_BTN}>Next <ArrowRight className="h-4 w-4" /></button> : <span />}
        </div>
        {lesson.module_recommended && (
          <p className="text-center text-[11px] text-muted-foreground">
            As an Amazon Associate, I earn from qualifying purchases.
          </p>
        )}
      </footer>
    </div>
  );
}