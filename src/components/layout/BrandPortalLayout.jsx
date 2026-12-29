import React from 'react';
import { Outlet, NavLink, Navigate, useNavigate } from 'react-router-dom';
import { Eye, Flame, Send, FolderOpen, Users } from 'lucide-react';
import { useBrandAccess, useSelectedBrand, teamCanOpen } from '@/hooks/useBrandAccess';
import { endPortalPreview } from '@/lib/portalPreview';
import PortalBrandSelector from '@/components/layout/PortalBrandSelector';
import PortalSidebar from '@/components/layout/PortalSidebar';
import { Spinner } from '@/components/crm/CrmUi';
import { useLocation } from 'react-router-dom';
import PortalContentSection from '@/components/portal/PortalContentSection';
import { pageKeyFromPath } from '@/lib/portalPages';

const portalNav = [
  { name: 'Brand Health Index', path: '/brand-portal/brand-health' },
  { name: 'Proposals', path: '/brand-portal/proposals' },
  { name: 'Project Requests', path: '/brand-portal/project-requests', icon: 'send' },
  { name: 'Client Workspace', path: '/brand-portal/workspace', icon: 'folder' },
  { name: 'Ignite OS', path: '/brand-portal/ignite', icon: 'flame' },
  { name: 'Brand Up', path: '/brand-portal/brand-up' },
  { name: 'Big Picture', path: '/brand-portal/big-picture' },
  { name: 'Corporate Brand', path: '/brand-portal/corporate' },
  { name: 'Personal Brand', path: '/brand-portal/personal' },
  { name: 'Media Kit', path: '/brand-portal/media-kit' },
  { name: 'Brand Guidelines', path: '/brand-portal/guidelines' },
  { name: 'Brand Assets', path: '/brand-portal/assets' },
  { name: 'Brain Hub', path: '/brand-portal/brain-hub' },
];


function NavItem({ item }) {
  return (
    <NavLink
      to={item.path}
      end={item.end}
      className={({ isActive }) =>
        `flex items-center justify-between border-l-2 px-3 py-2.5 text-sm transition-colors duration-200 ${
          isActive
             ? 'border-primary font-medium text-foreground bg-primary/5'
             : 'border-transparent text-muted-foreground hover:bg-accent hover:text-foreground'
        }`
      }
    >
      {({ isActive }) =>
        <>
          <span
            className="mr-3">
            {item.name}
          </span>
          {item.icon === 'flame' &&
        <Flame
          className="w-4 h-4 flex-shrink-0"
          strokeWidth={1.5}
          style={{ stroke: 'url(#bp-nav-warm-gradient)' }}
          />

        }
          {item.icon === 'send' &&
        <Send
          className="w-3.5 h-3.5 flex-shrink-0 ml-2"
          strokeWidth={1.5}
          />

        }
          {item.icon === 'users' &&
        <Users
          className="w-4 h-4 flex-shrink-0"
          strokeWidth={1.5}
          />
        }
          {item.icon === 'folder' &&
        <FolderOpen
          className="w-4 h-4 flex-shrink-0"
          strokeWidth={1.5}
          />
        }
        </>
      }
    </NavLink>);

}

export default function BrandPortalLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { brands, isAdmin, isLoading, preview } = useBrandAccess();
  const [brand, selectBrand] = useSelectedBrand(brands);
  // Navigation follows the role on the selected brand.
  const restricted = !isAdmin && brand?.role === 'team_member';
  const canManageBrand = !!brand && (isAdmin || brand.role !== 'team_member');
  const nav = [
    ...(restricted ? portalNav.filter((item) => teamCanOpen(item.path)) : portalNav),
    ...(canManageBrand ? [{ name: 'Team Access', path: '/brand-portal/team', icon: 'users' }] : []),
  ];
  const selector = <PortalBrandSelector brands={brands} brand={brand} onSelect={selectBrand} />;
  const currentItem = nav.find((item) => location.pathname === item.path) || nav[0];

  if (isLoading) return <Spinner />;
  if (restricted && !teamCanOpen(location.pathname)) return <Navigate to="/brand-portal/workspace" replace />;
  const pageKey = pageKeyFromPath(location.pathname);

  const renderItems = (items) => items.map((item) => <NavItem key={item.path} item={item} />);

  const exitPreview = () => {
    const clientId = preview?.client_id;
    endPortalPreview();
    navigate(clientId ? `/admin/agency/clients/${clientId}` : '/admin/agency/clients');
  };

  return (
    <div className="animate-fade-in">
      {preview && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-md border border-primary/40 bg-primary/10 px-4 py-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <Eye className="h-4 w-4 flex-shrink-0 text-primary" />
            <p className="text-sm text-foreground">
              Previewing <span className="font-medium">{preview.company_name}</span> as{' '}
              {preview.contact_name || preview.contact_email || 'the primary contact'}
              <span className="ml-2 text-xs uppercase tracking-widest text-muted-foreground">View only</span>
            </p>
          </div>
          <button
            type="button"
            onClick={exitPreview}
            className="inline-flex items-center gap-2 rounded-md border border-border bg-card px-4 py-1.5 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
          >
            Exit preview
          </button>
        </div>
      )}
    <div className="flex min-h-[calc(100vh-10rem)] flex-col gap-6 lg:flex-row lg:gap-10">
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <defs>
          <linearGradient id="bp-nav-warm-gradient" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#b3232c" />
            <stop offset="55%" stopColor="#d9622c" />
            <stop offset="100%" stopColor="#f0d9b5" />
          </linearGradient>
        </defs>
      </svg>
      <PortalSidebar
        label="Brand Portal"
        navLabel="Brand Portal pages"
        currentName={currentItem.name}
        selector={preview ? null : selector}
        mobileTop={preview ? null : <PortalBrandSelector brands={brands} brand={brand} onSelect={selectBrand} id="portal-brand-mobile" />}
      >
        {renderItems(nav)}
      </PortalSidebar>

      <main className="min-w-0 flex-1 lg:py-2">
        {/* Preview is view-only: disabling the fieldset blocks every save control
            inside the page, so nothing can be written to the client's portal. */}
        <fieldset disabled={!!preview} className="m-0 min-w-0 w-full border-0 p-0">
          <Outlet key={brand?.id || 'personal'} context={{ brand, brands, isAdmin, preview }} />
        </fieldset>
        {pageKey && <PortalContentSection key={pageKey} pageKey={pageKey} />}
      </main>
    </div>
    </div>
  );
}