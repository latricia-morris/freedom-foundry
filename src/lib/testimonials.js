import { base44 } from '@/api/base44Client';

/** Calls the testimonial API and returns its data. */
export async function testimonialApi(action, payload = {}) {
  const res = await base44.functions.invoke('testimonials', { action, ...payload });
  return res.data;
}

/** The login-protected review form, with the item already chosen. */
export const reviewLink = (type, id) =>
  `/testimonials/new?item_type=${encodeURIComponent(type)}${id ? `&item_id=${encodeURIComponent(id)}` : ''}`;

/** Approved reviews for one course or service, newest first. */
export async function approvedTestimonials(itemType, itemId) {
  const page = await base44.entities.Testimonial.filter(
    { item_type: itemType, item_id: itemId, status: 'approved' },
    { sort: '-created_date', limit: 50 },
  );
  return page?.items || [];
}