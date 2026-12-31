// The service catalog members can review. One list, so the review form and the
// page that shows the reviews always agree on ids and titles.
export const SERVICES = [
  { id: 'service-brand-strategy', title: 'Brand Strategy' },
  { id: 'service-rebranding', title: 'Rebranding' },
  { id: 'service-identity', title: 'Brand Identity & Graphic Design' },
  { id: 'service-messaging', title: 'Messaging & Copywriting' },
  { id: 'service-web', title: 'Website Strategy, Design & Digital Experience' },
  { id: 'service-launch', title: 'Launch / Brand Activation' },
];

export const serviceById = (id) => SERVICES.find((s) => s.id === id) || null;