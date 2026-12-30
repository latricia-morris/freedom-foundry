import React from 'react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

const FAQ = [
  {
    q: "What if I'm not a natural speaker?",
    a: "This course is built for people who already know their work and want to be heard when they talk about it. You don't need to be a natural, and you'll work through every step in the workbook.",
  },
  {
    q: 'How long does it take?',
    a: 'You work through ten lessons at your own pace, and every lesson has audio and a transcript so you can fit it around your schedule.',
  },
  {
    q: 'Is the audio and workbook included?',
    a: 'Yes. Every lesson includes audio, a transcript and a written summary, and every module has workbook exercises that save as you go.',
  },
  {
    q: "What if it doesn't work for me?",
    a: "Complete the first three exercises in the workbook, and if the course still isn't worth it to you, ask for a refund within 30 days.",
  },
];

/** Common questions, above the final button. */
export default function Faq() {
  return (
    <section className="mx-auto max-w-2xl text-left">
      <h2 className="text-center font-heading text-3xl font-light text-foreground sm:text-4xl">Questions</h2>
      <Accordion type="single" collapsible className="mt-6">
        {FAQ.map((item) => (
          <AccordionItem key={item.q} value={item.q} className="border-border">
            <AccordionTrigger className="text-base font-medium text-foreground">{item.q}</AccordionTrigger>
            <AccordionContent className="text-base leading-relaxed text-foreground/80">{item.a}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}