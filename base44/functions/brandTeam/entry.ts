import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { roleForBrand, canManage, normalizeEmail } from '../../shared/portal/memberBrands.ts';

const ROLES = ['owner', 'brand_admin', 'team_member'];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const APP_URL = 'https://freedomfoundry.vip';
const pick = (m) => ({ id: m.id, email: m.email, role: m.role, added_by_email: m.added_by_email || '', created_date: m.created_date });

// Everyone who owns a brand: the primary contact, plus a billing contact when one is set.
const ownerEmails = (client) => [...new Set([client.primary_contact_email, client.billing_contact_email].map(normalizeEmail).filter(Boolean))];

// Brand access management: list, add, change role (Owner / Brand Admin / Team Member), remove.
// Allowed for agency admins and the brand's owner / Brand Admins only.
export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    const { action, agency_client_id, email, role, membership_id } = await req.json().catch(() => ({}));
    if (!['list', 'add', 'setRole', 'remove'].includes(action)) return Response.json({ error: 'Unknown action' }, { status: 400 });
    if (!agency_client_id) return Response.json({ error: 'agency_client_id is required' }, { status: 400 });

    const myRole = await roleForBrand(base44, user, agency_client_id);
    if (!canManage(myRole)) return Response.json({ error: 'You cannot manage access for this brand.' }, { status: 403 });

    const db = base44.asServiceRole.entities;
    const client = await db.AgencyClient.get(agency_client_id).catch((e) => (e.status === 404 ? null : Promise.reject(e)));
    if (!client) return Response.json({ error: 'Not found' }, { status: 404 });
    const owners = ownerEmails(client);
    const addedBy = normalizeEmail(user.email);

    const findMembership = async (address) => (await db.BrandMembership.filter({ agency_client_id, email: address }, { limit: 1 })).items[0] || null;

    const saveRole = async (address, nextRole) => {
      const existing = await findMembership(address);
      if (existing) await db.BrandMembership.update(existing.id, { role: nextRole });
      else await db.BrandMembership.create({ agency_client_id, email: address, role: nextRole, added_by_email: addedBy });
    };

    const dropFromOwners = async (address) => {
      const patch = {};
      if (normalizeEmail(client.primary_contact_email) === address) patch.primary_contact_email = '';
      if (normalizeEmail(client.billing_contact_email) === address) patch.billing_contact_email = '';
      if (Object.keys(patch).length) await db.AgencyClient.update(agency_client_id, patch);
    };

    // A brand has one owner. Promoting someone hands them the brand and leaves
    // whoever held it before on the portal as a Brand Admin.
    const makeOwner = async (address) => {
      const previous = owners.filter((owner) => owner !== address);
      const patch = { primary_contact_email: address };
      if (previous.includes(normalizeEmail(client.billing_contact_email))) patch.billing_contact_email = '';
      await db.AgencyClient.update(agency_client_id, patch);
      const mine = await findMembership(address);
      if (mine) await db.BrandMembership.delete(mine.id);
      for (const prev of previous) await saveRole(prev, 'brand_admin');
    };

    const loadMember = async () => {
      const m = membership_id ? await db.BrandMembership.get(membership_id).catch((e) => (e.status === 404 ? null : Promise.reject(e))) : null;
      return m && m.agency_client_id === agency_client_id ? m : null;
    };

    let notice = '';

    if (action === 'add') {
      const clean = normalizeEmail(email);
      if (!EMAIL_RE.test(clean)) return Response.json({ error: 'Enter a valid email address.' }, { status: 400 });
      if (!ROLES.includes(role)) return Response.json({ error: 'Choose Owner, Brand Admin or Team Member.' }, { status: 400 });
      // The User entity only takes the positional form, and returns a plain array.
      const registered = (await db.User.filter({ email: clean }, '-created_date', 1)).length > 0;
      // Invite before saving access, so a failed invite leaves nothing behind.
      if (!registered) await base44.users.inviteUser(clean, 'user');
      if (role === 'owner') {
        if (!owners.includes(clean)) await makeOwner(clean);
      } else {
        await dropFromOwners(clean);
        await saveRole(clean, role);
      }

      if (registered) {
        // Someone who already has an account gets told about the new access instead of an invite.
        const portal = `${req.headers.get('X-Base44-App-Url') || APP_URL}/brand-portal`;
        await base44.asServiceRole.integrations.Core.SendEmail({
          to: clean,
          subject: `You now have access to ${client.company_name || 'your brand portal'}`,
          body: [
            `Hello,`,
            ``,
            `You have been added to ${client.company_name || 'a brand'} in the Freedom Foundry portal as ${role === 'owner' ? 'the Owner' : role === 'brand_admin' ? 'a Brand Admin' : 'a Team Member'}.`,
            ``,
            `Open your portal: ${portal}`,
            ``,
            `— Freedom Foundry`,
          ].join('\n'),
        }).catch((e) => console.error('brand access email failed', e.message));
        notice = `Access saved. ${clean} already has an account, so an email let them know.`;
      } else {
        notice = `Invite sent to ${clean}.`;
      }
    }

    if (action === 'setRole') {
      const clean = normalizeEmail(email);
      if (!clean) return Response.json({ error: 'An email address is required.' }, { status: 400 });
      if (!ROLES.includes(role)) return Response.json({ error: 'Choose Owner, Brand Admin or Team Member.' }, { status: 400 });
      if (role === 'owner') {
        if (!owners.includes(clean)) await makeOwner(clean);
        notice = `${clean} is now the owner of this brand.`;
      } else {
        await dropFromOwners(clean);
        await saveRole(clean, role);
        notice = `${clean} is now ${role === 'brand_admin' ? 'a Brand Admin' : 'a Team Member'}.`;
      }
    }

    if (action === 'remove') {
      const m = await loadMember();
      if (!m) return Response.json({ error: 'Not found' }, { status: 404 });
      await db.BrandMembership.delete(m.id);
    }

    const [fresh, members] = await Promise.all([
      db.AgencyClient.get(agency_client_id),
      db.BrandMembership.filter({ agency_client_id }, { sort: 'created_date', limit: 200 }),
    ]);
    return Response.json({
      brand: { id: fresh.id, name: fresh.company_name },
      owners: ownerEmails(fresh),
      members: members.items.map(pick),
      my_role: myRole,
      notice,
    });
  } catch (error) {
    console.error('brandTeam failed', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}