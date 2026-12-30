import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import BuyButton from '@/components/sales/BuyButton';
import CourseBody from '@/components/sales/CourseBody';
import HeroVideo from '@/components/sales/HeroVideo';
import PricePromise from '@/components/sales/PricePromise';
import ProofBar from '@/components/sales/ProofBar';
import Testimonials from '@/components/sales/Testimonials';
import Faq from '@/components/sales/Faq';
import GuaranteeCard from '@/components/sales/GuaranteeCard';
import PriceBlock from '@/components/learn/PriceBlock';
import { learnApi } from '@/lib/learn';

/** The public sales page for Command the Room. */
export default function CommandTheRoom() {
  const [offering, setOffering] = useState(null);
  const [testimonials, setTestimonials] = useState([]);

  useEffect(() => {
    learnApi('sales', { slug: 'command-the-room' })
      .then((res) => { setOffering(res.offering); setTestimonials(res.testimonials || []); })
      .catch(() => setOffering(null));
  }, []);

  const canEdit = !!offering?.can_edit;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <section className="mx-auto max-w-4xl px-5 pb-12 pt-14 text-center sm:px-8 sm:pb-16 sm:pt-20">
        <h1 className="font-heading text-4xl font-light leading-[1.08] text-foreground sm:text-6xl">
          You&rsquo;ve earned the room. Now learn to command it.
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-foreground/85 sm:text-xl">
          Ten lessons in communicating with the confidence and conviction that earns you the attention and respect you deserve.
        </p>
        {offering && <HeroVideo url={offering.sales_video_url} canEdit={canEdit} />}
        <div className="mt-8 flex min-h-14 justify-center">
          {offering && <BuyButton offering={offering} label="Get Command the Room" scrollTo="price" />}
        </div>
        {offering && <PricePromise offering={offering} />}
      </section>

      <ProofBar />

      <Testimonials items={testimonials} />

      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
        {offering && <CourseBody offering={offering} canEdit={canEdit} />}
      </div>

      <section id="price" className="border-t border-border">
        <div className="mx-auto max-w-3xl px-5 py-14 text-center sm:px-8 sm:py-20">
          {offering ? (
            <>
              <PriceBlock offering={offering} large className="flex flex-col items-center" />
              <div className="mt-12">
                <Faq />
              </div>
              <GuaranteeCard offering={offering} />
              <div className="mt-8 flex justify-center">
                <BuyButton offering={offering} label="Get Command the Room" />
              </div>
            </>
          ) : (
            <div className="mx-auto h-14 w-64 animate-pulse rounded-md bg-card" />
          )}
        </div>
      </section>

      <footer className="mt-4 border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-4 px-5 py-8 text-sm text-muted-foreground sm:px-8">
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