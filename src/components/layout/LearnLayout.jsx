import React, { useEffect, useState } from 'react';
import { Outlet, useParams } from 'react-router-dom';
import PortalSidebar from '@/components/layout/PortalSidebar';
import LessonNav from '@/components/learn/LessonNav';
import { learnApi } from '@/lib/learn';

/** The course portal frame: the portal sidebar of lessons beside every course page. */
export default function LearnLayout() {
  const { offeringId, lessonId } = useParams();
  const [outline, setOutline] = useState(null);

  // Reloaded on every lesson so completion marks in the sidebar stay current.
  useEffect(() => {
    learnApi('offering', { offering_id: offeringId }).then(setOutline).catch(() => setOutline(null));
  }, [offeringId, lessonId]);

  const lessons = outline ? outline.groups.flatMap((g) => g.lessons) : [];
  const current = lessons.find((l) => l.id === lessonId);
  const fallbackName = outline?.offering.kind === 'book' ? 'Chapters' : 'Lessons';

  return (
    <div className="flex min-h-[calc(100vh-10rem)] flex-col gap-6 lg:flex-row lg:gap-10">
      {outline && lessons.length > 0 && (
        <PortalSidebar
          label={outline.offering.title}
          navLabel={outline.offering.kind === 'book' ? 'Chapters' : 'Lessons'}
          currentName={current?.title || fallbackName}
        >
          <LessonNav offeringId={offeringId} lessons={lessons} currentId={lessonId} hasAccess={outline.offering.has_access} />
        </PortalSidebar>
      )}
      <main className="min-w-0 flex-1">
        <Outlet />
      </main>
    </div>
  );
}