import { Bell, FileText, Landmark, Search } from 'lucide-react';

import {
  MobileAppHeader,
  MobileAppHeaderAction,
  MobileAppHeaderBack,
  MobileAppHeaderBrand,
  MobileAppHeaderMenu,
} from '@/components/ui/mobile-app-header';

const SURFACES = ['white', 'pattern', 'brand'] as const;

export function MobileAppHeaderDefault() {
  return (
    <div className='w-full max-w-md'>
      <MobileAppHeader
        title='Seva Portal'
        description='Department of Citizen Services'
        leading={<MobileAppHeaderBrand emblem={<Landmark />} logo={<FileText />} />}
        actions={
          <MobileAppHeaderAction aria-label='Notifications'>
            <Bell aria-hidden />
          </MobileAppHeaderAction>
        }
      />
    </div>
  );
}

export function MobileAppHeaderSurfaces() {
  return (
    <div className='flex w-full max-w-md flex-col gap-6'>
      {SURFACES.map(surface => (
        <MobileAppHeader
          key={surface}
          surface={surface}
          title='Seva Portal'
          description='Department of Citizen Services'
          leading={<MobileAppHeaderMenu aria-label={`Open menu, ${surface}`} />}
          actions={
            <MobileAppHeaderAction aria-label={`Search, ${surface}`}>
              <Search aria-hidden />
            </MobileAppHeaderAction>
          }
        />
      ))}
    </div>
  );
}

export function MobileAppHeaderInternal() {
  return (
    <div className='flex w-full max-w-md flex-col gap-6'>
      <MobileAppHeader title='My documents' leading={<MobileAppHeaderBack />} />
      <MobileAppHeader
        align='center'
        title='My documents'
        description='12 saved'
        leading={<MobileAppHeaderBack />}
        actions={
          <MobileAppHeaderAction aria-label='Search documents'>
            <Search aria-hidden />
          </MobileAppHeaderAction>
        }
      />
    </div>
  );
}
