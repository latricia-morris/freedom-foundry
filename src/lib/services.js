// The service catalog, mirroring the ids used by the Service Hub cards.
export const SERVICES = [
  { id: 'service-brand-strategy', title: 'Brand Strategy' },
  { id: 'service-rebranding', title: 'Rebranding' },
  { id: 'service-identity', title: 'Brand Identity & Graphic Design' },
  { id: 'service-messaging', title: 'Messaging & Copywriting' },
  { id: 'service-web', title: 'Website Strategy, Design & Digital Experience' },
  { id: 'service-launch', title: 'Launch / Brand Activation' },
];

export const serviceTitle = (id) => SERVICES.find((s) => s.id === id)?.title || 'Service';