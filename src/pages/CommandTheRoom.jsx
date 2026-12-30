import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import BuyButton from '@/components/sales/BuyButton';
import CourseBody from '@/components/sales/CourseBody';
import PriceBlock from '@/components/learn/PriceBlock';
import HowGuaranteeWorks from '@/components/learn/HowGuaranteeWorks';
import { learnApi } from '@/lib/learn';
import { guaranteeSummary } from '@/lib/guarantee';

/** The public sales page for Command the Room. */
export default function CommandTheRoom() {
  const [offering, setOffering] = useState(null);

  useEffect(() => {
    learnApi('sales', { slug: 'command-the-room' }).then((res) => setOffering(res.offering)).catch(() => setOffering(null));
  }, []);

  const guarantee = offering?.guarantee || {};
  const course = {
    title: offering?.title,
    days: guarantee.days,
    exercise_count: guarantee.exercise_count,
    workthrough_days: guarantee.workthrough_days,
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <section className="mx-auto max-w-4xl px-5 pb-14 pt-16 text-center sm:px-8 sm:pb-20 sm:pt-24">
        <h1 className="font-heading text-4xl font-light leading-[1.08] text-foreground sm:text-6xl">
          You&rsquo;ve earned the room. Now learn to command it.
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground sm:text-xl">
          Ten lessons in communicating with the confidence and conviction that earns you the attention and respect you deserve.
        </p>
        <div className="mt-10 flex min-h-14 justify-center">
          {offering && <BuyButton offering={offering} label="Get Command the Room" scrollTo="price" />}
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-5 pb-16 sm:px-8 sm:pb-24">
        <CourseBody />
      </div>

      <section id="price" className="border-t border-border">
        <div className="mx-auto max-w-xl px-5 py-16 text-center sm:px-8 sm:py-24">
          {offering ? (
            <>
              <PriceBlock offering={offering} large className="flex flex-col items-center" />
              {guarantee.enabled && (
                <>
                  <p className="mt-8 text-sm leading-relaxed text-muted-foreground">
                    {guaranteeSummary({
                      exercise_count: guarantee.exercise_count,
                      days: guarantee.days,
                      workthrough_days: guarantee.workthrough_days,
                    })}
                  </p>
                  <div className="mt-4">
                    <HowGuaranteeWorks course={course} />
                  </div>
                </>
              )}
              <div className="mt-8 flex justify-center">
                <BuyButton offering={offering} label="Get Command the Room" />
              </div>
            </>
          ) : (
            <div className="mx-auto h-14 w-64 animate-pulse rounded-md bg-card" />
          )}
        </div>
      </section>

      <footer className="mt-10 border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-4 px-5 py-9 text-sm text-muted-foreground sm:px-8">
          <span>© {new Date().getFullYear()} The Brand Revivalist®</span>
          <div className="flex gap-5">
            <Link to="/" className="hover:text-primary">Home</Link>
            <Link to="/privacy" className="hover:text-primary">Privacy</Link>
            <Link to="/terms" className="hover:text-primary">Terms</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}