import React from 'react';
import DriveBrowser from '@/components/portal/DriveBrowser';

/**
 * The Drive folder linked to this brand, browsable in place. The folder comes
 * from the brand the portal is showing, so an agency preview sees the client's
 * own folders exactly as the client does.
 */
export default function ClientDriveFolder({ brand }) {
  const folderId = brand?.drive_folder_id;
  if (!folderId) return null;

  return (
    <section className="mb-10">
      <DriveBrowser
        key={folderId}
        rootFolderId={folderId}
        rootFolderName={brand.drive_folder_name || brand.company_name || 'Brand Files'}
        headingOutside
      />
    </section>
  );
}