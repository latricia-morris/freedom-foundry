import React from 'react';
import { Image } from '@/components/ui/image';
import BuyButton from '@/components/sales/BuyButton';
import PortalPreview from '@/components/sales/PortalPreview';

const HEADSHOT = 'https://thebrandrevivalist.com/wp-content/uploads/2026/12/LaTricia-Morris-Queen-Street-Photography-12-e1796825215775.avif';

const MODULES = [
  ['Owning Your Proof', "You've already got what it takes to walk in with swagger, so find out which of your accomplishments should be doing the talking."],
  ['Facing the Six Fears', "Find out what's really driving your nerves so you can kick the crap to the curb and finally step out with confidence."],
  ['Finding Your Footing', "Get clear on who you are and who you're here to serve, and build the foundation that keeps you steady in any room."],
  ['Shifting Your State', 'Discover the surprising move that turns your nerves into the energy that makes you more confident and more persuasive.'],
  ['Owning Your Movement', 'Find the thing people are actually saying yes to, and step into your version of better with the conviction that gets a room to lean in.'],
  ['Distilling Your Message', "We're going to identify the central idea worth being remembered for, and say it so it sticks."],
  ['Stacking Your Story Bank', 'Discover the system behind the stories that move people most, and build a bank of your own ready to use in any room.'],
  ['Landing Your Answers', 'The same five questions come up in every room, so learn to answer each one with a clarity and conviction that draws people in.'],
  ['Opening Strong', 'The first thirty seconds set the tone for everything after, and there are three doors in that pull people in right away.'],
  ['Moving the Room', "Discover what makes your words stay with people long after you've finished speaking, and leave every room better for having had you in it."],
];

const INCLUDED = [
  ['Ten lessons you can take anywhere.', 'Each one has audio, a full transcript and a written summary, so you can listen on the drive or read between meetings.'],
  ['A private workbook where the real work gets done.', 'Every module has exercises that turn what you just heard into your own message, stories and answers, and your work saves as you go so you can come back and sharpen it any time.'],
  ['A complete set of communication tools that are yours by the end.', "You'll have your movement manifesto, your one-liner, your thirty-second commercial, your elevator pitch, your story bank, your answers to the five questions you'll be asked most, and your opening lines."],
];

const CREDENTIALS = [
  'Selected from over 7,000 applications, Top 50 twice',
  'Evening finalist twice',
  '12+ years leading workshops and presentations',
];

const Eyebrow = ({ children }) => (
  <p className="text-[10px] uppercase tracking-[0.3em] text-primary">{children}</p>
);

const BODY = 'text-lg leading-relaxed text-foreground/85 sm:text-xl';

/** Everything between the hero and the price. */
export default function CourseBody({ offering, canEdit }) {
  return (
    <div className="space-y-12 sm:space-y-16">
      <section className="mx-auto max-w-3xl">
        <Eyebrow>The problem</Eyebrow>
        <p className={`mt-5 ${BODY}`}>
          Most business owners and leaders I work with are excellent at what they do, yet they struggle to communicate that value to the people who need it most. It shows up at networking events and mixers, in group introductions, in presentations, and any time someone asks what you do and the answer comes out as less than the work deserves.
        </p>
        <p className={`mt-5 ${BODY}`}>
          That gap costs real money. A forgettable introduction becomes a lead who never calls back, a pitch delivered without conviction goes to whoever sounded surer, and the valuable people in your sphere never quite lean in.
        </p>
      </section>

      <section className="mx-auto max-w-3xl">
        <Eyebrow>Why it matters</Eyebrow>
        <p className={`mt-5 ${BODY}`}>
          Few people have said it as plainly as Warren Buffett, who built one of the largest fortunes in history and still credits a public speaking course for his success. In a 2018 video, he told young people:
        </p>
        <blockquote className="mt-7 border-l-2 border-primary pl-6">
          <p className="font-heading text-2xl font-light leading-snug text-primary sm:text-3xl">
            &ldquo;The one easy way to become worth 50% more than you are now &mdash; at least &mdash; is to hone your communication skills &mdash; both written and verbal.&rdquo;
          </p>
          <footer className="mt-4 text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Warren Buffett</footer>
        </blockquote>
        <p className={`mt-7 ${BODY}`}>
          That number is his opinion rather than a guarantee, but the point behind it holds. Your ability to communicate is the bridge between what you offer and the people who are looking for it.
        </p>
      </section>

      <section className="mx-auto max-w-3xl">
        <Eyebrow>What this course is</Eyebrow>
        <p className={`mt-5 ${BODY}`}>
          Command the Room is a ten-lesson course for people in business and entrepreneurship who need to communicate well when networking, introducing themselves to a group, presenting, or speaking in public. It begins with your own proof and finishes with moving a room, and between those two points you&rsquo;ll work through the fears that hold you back, steady your body and your nerves, tighten your message, and build the stories and answers you&rsquo;ll draw on again and again.
        </p>
      </section>

      <section>
        <div className="mx-auto max-w-3xl"><Eyebrow>What you get</Eyebrow></div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {INCLUDED.map(([title, line]) => (
            <div key={title} className="editorial-card">
              <h3 className="font-heading text-xl leading-snug text-foreground">{title}</h3>
              <p className="mt-3 text-base leading-relaxed text-foreground/80">{line}</p>
            </div>
          ))}
          <div className="editorial-card">
            <h3 className="font-heading text-xl leading-snug text-foreground">Lifetime access, including any updates I make to the course.</h3>
            <p className="mt-3 text-sm leading-relaxed text-foreground/70">
              Lifetime means for as long as Command the Room is offered. Updates are added at my discretion. New, separate programs may be sold separately.
            </p>
          </div>
        </div>
        <div className="mx-auto max-w-3xl">
          <PortalPreview url={offering?.portal_preview_url} canEdit={canEdit} />
        </div>
      </section>

      <section className="mx-auto max-w-3xl">
        <Eyebrow>The 10 modules</Eyebrow>
        <ol className="mt-5 space-y-5">
          {MODULES.map(([name, line], i) => (
            <li key={name} className="flex gap-5 border-t border-border pt-5 first:border-0 first:pt-0">
              <span className="font-heading text-2xl font-light text-primary">{String(i + 1).padStart(2, '0')}</span>
              <div className="min-w-0">
                <h3 className="font-heading text-xl text-foreground">{name}</h3>
                <p className="mt-2 text-base leading-relaxed text-foreground/80">{line}</p>
              </div>
            </li>
          ))}
        </ol>
        {offering && (
          <div className="mt-10 flex justify-center">
            <BuyButton offering={offering} label="Get Command the Room" />
          </div>
        )}
      </section>

      <section className="mx-auto grid max-w-3xl gap-4 sm:grid-cols-2">
        <div className="editorial-card">
          <Eyebrow>Who it&rsquo;s for</Eyebrow>
          <p className="mt-3 text-base leading-relaxed text-foreground/80">
            This course is for entrepreneurs, business owners and leaders who are already good at what they do and want to be heard when they talk about it.
          </p>
        </div>
        <div className="editorial-card">
          <Eyebrow>Who it&rsquo;s not for</Eyebrow>
          <p className="mt-3 text-base leading-relaxed text-foreground/80">
            This course isn&rsquo;t for you if you want someone to hand you a script, if you&rsquo;re hoping to fake confidence instead of building it, or if you&rsquo;re not willing to put in the reps. The people who get the most out of Command the Room are ready to get uncomfortable on the way to getting good.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-4xl">
        <div className="grid items-start gap-8 sm:grid-cols-[220px_minmax(0,1fr)]">
          <div className="overflow-hidden rounded-xl border border-border bg-card">
            <Image src={HEADSHOT} alt="LaTricia Morris" className="aspect-[4/5] w-full object-cover object-center" />
          </div>
          <div className="min-w-0">
            <Eyebrow>Why listen to me</Eyebrow>
            <ul className="mt-4 space-y-2">
              {CREDENTIALS.map((line) => (
                <li key={line} className="flex gap-3 text-base leading-relaxed text-foreground">
                  <span className="mt-2 h-1 w-1 flex-none rounded-full bg-primary" />
                  {line}
                </li>
              ))}
            </ul>
            <p className="mt-5 text-lg leading-relaxed text-foreground/85 sm:text-xl">
              I&rsquo;m LaTricia Morris, a strategic brand consultant, and I started my agency, Ox &amp; Iron, with less than $400 and a great deal of tenacity. I&rsquo;m a Certified Brand Master, trained under Stephen Houraghan at Brand Master Academy. In all my years working with entrepreneurs and leaders, the most common challenge I see is the struggle to communicate their value to the people who need and want it most, and I built this course to help close that gap.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}