'use client';

import { Banknote, FileText, GraduationCap, HeartPulse, Home, Landmark } from 'lucide-react';

import {
  MegaMenu,
  MegaMenuCategories,
  MegaMenuCategory,
  MegaMenuCategoryList,
  MegaMenuCategoryPanel,
  MegaMenuContent,
  MegaMenuGroup,
  MegaMenuGroupItem,
  MegaMenuGroups,
  MegaMenuItem,
  MegaMenuLink,
  MegaMenuList,
  MegaMenuPromo,
  MegaMenuPromoCard,
  MegaMenuSection,
  MegaMenuTrigger,
} from '@/components/ui/mega-menu';
import { Tag } from '@/components/ui/tag';
import { Label1 } from '@/components/ui/typography';

const GROUPS = [
  { title: 'Certificates', items: ['Birth certificate', 'Income certificate', 'Domicile'] },
  { title: 'Land and property', items: ['Land records', 'Property tax', 'Mutation'] },
  { title: 'Transport', items: ['Driving licence', 'Vehicle registration', 'Pay a challan'] },
  { title: 'Welfare', items: ['Ration card', 'Pensions', 'Scholarships'] },
];

const CATEGORIES = [
  { value: 'citizens', label: 'Citizens' },
  { value: 'business', label: 'Business' },
  { value: 'farmers', label: 'Farmers' },
];

const SERVICES = [
  { icon: <HeartPulse />, label: 'Health', description: 'Hospitals, insurance and records' },
  { icon: <GraduationCap />, label: 'Education', description: 'Scholarships and results' },
  { icon: <Banknote />, label: 'Payments', description: 'Taxes, fees and refunds' },
  { icon: <Home />, label: 'Housing', description: 'Schemes and property tax' },
];

function Groups({ count = 3 }: { count?: number }) {
  return GROUPS.slice(0, count).map(group => (
    <MegaMenuGroup key={group.title} title={group.title}>
      {group.items.map(item => (
        <MegaMenuGroupItem key={item} href='#'>
          {item}
        </MegaMenuGroupItem>
      ))}
    </MegaMenuGroup>
  ));
}

function PromoCards() {
  return (
    <>
      <MegaMenuPromoCard href='#' className='bg-primary-100 flex items-end p-4'>
        <Label1 className='text-primary'>Link Aadhaar to your ration card</Label1>
      </MegaMenuPromoCard>
      <MegaMenuPromoCard href='#' className='bg-success-100 flex items-end p-4'>
        <Label1 className='text-success-text'>Scholarship applications are open</Label1>
      </MegaMenuPromoCard>
    </>
  );
}

export function MegaMenuDefault() {
  return (
    <div className='relative mb-80 w-full'>
      <MegaMenu aria-label='Categories example'>
        <MegaMenuList>
          <MegaMenuItem>
            <MegaMenuTrigger>Services</MegaMenuTrigger>
            <MegaMenuContent>
              <MegaMenuCategories defaultValue='citizens'>
                <MegaMenuCategoryList aria-label='Audience'>
                  {CATEGORIES.map(category => (
                    <MegaMenuCategory key={category.value} value={category.value}>
                      {category.label}
                    </MegaMenuCategory>
                  ))}
                </MegaMenuCategoryList>
                {CATEGORIES.map((category, index) => (
                  <MegaMenuCategoryPanel key={category.value} value={category.value}>
                    <MegaMenuGroups columns={3} divided>
                      <Groups count={3 - index} />
                    </MegaMenuGroups>
                  </MegaMenuCategoryPanel>
                ))}
              </MegaMenuCategories>
            </MegaMenuContent>
          </MegaMenuItem>
          <MegaMenuItem>
            <MegaMenuLink href='#'>Contact</MegaMenuLink>
          </MegaMenuItem>
        </MegaMenuList>
      </MegaMenu>
    </div>
  );
}

export function MegaMenuColumns() {
  return (
    <div className='relative mb-80 w-full'>
      <MegaMenu aria-label='Columns example'>
        <MegaMenuList>
          <MegaMenuItem>
            <MegaMenuTrigger>Services</MegaMenuTrigger>
            <MegaMenuContent>
              <MegaMenuGroups columns={3} divided>
                {['Popular', 'New', 'For families'].map((title, index) => (
                  <MegaMenuGroup key={title} title={title}>
                    <MegaMenuGroupItem
                      href='#'
                      icon={<FileText />}
                      description='Apply, renew or download a copy'
                      tag={index === 1 ? <Tag size='s'>New</Tag> : undefined}
                    >
                      Certificates
                    </MegaMenuGroupItem>
                    <MegaMenuGroupItem
                      href='#'
                      icon={<Landmark />}
                      description='Find a scheme you are eligible for'
                    >
                      Schemes
                    </MegaMenuGroupItem>
                  </MegaMenuGroup>
                ))}
              </MegaMenuGroups>
            </MegaMenuContent>
          </MegaMenuItem>
        </MegaMenuList>
      </MegaMenu>
    </div>
  );
}

export function MegaMenuGrid() {
  return (
    <div className='relative mb-80 w-full'>
      <MegaMenu aria-label='Grid example'>
        <MegaMenuList>
          <MegaMenuItem>
            <MegaMenuTrigger>All services</MegaMenuTrigger>
            <MegaMenuContent>
              <MegaMenuGroups columns={4} className='lg:px-10'>
                <Groups count={4} />
              </MegaMenuGroups>
            </MegaMenuContent>
          </MegaMenuItem>
        </MegaMenuList>
      </MegaMenu>
    </div>
  );
}

export function MegaMenuWithPromo() {
  return (
    <div className='relative mb-96 w-full'>
      <MegaMenu aria-label='Promo example'>
        <MegaMenuList>
          <MegaMenuItem>
            <MegaMenuTrigger>Services</MegaMenuTrigger>
            <MegaMenuContent>
              <MegaMenuGroups columns={3} className='flex-[3]'>
                <Groups />
              </MegaMenuGroups>
              <MegaMenuPromo>
                <PromoCards />
              </MegaMenuPromo>
            </MegaMenuContent>
          </MegaMenuItem>
        </MegaMenuList>
      </MegaMenu>
    </div>
  );
}

export function MegaMenuFramedCategories() {
  return (
    <div className='relative mb-96 w-full'>
      <MegaMenu aria-label='Framed categories example'>
        <MegaMenuList>
          <MegaMenuItem>
            <MegaMenuTrigger>Services</MegaMenuTrigger>
            <MegaMenuContent layout='framed'>
              <MegaMenuCategories defaultValue='citizens'>
                <MegaMenuCategoryList aria-label='Audience'>
                  {CATEGORIES.map(category => (
                    <MegaMenuCategory key={category.value} value={category.value}>
                      {category.label}
                    </MegaMenuCategory>
                  ))}
                </MegaMenuCategoryList>
                {CATEGORIES.map(category => (
                  <MegaMenuCategoryPanel key={category.value} value={category.value}>
                    <MegaMenuSection
                      title={`Services for ${category.label.toLowerCase()}`}
                      description='Apply online, track your application and pay fees.'
                    >
                      <MegaMenuGroup className='[&>ul]:grid [&>ul]:gap-x-5 [&>ul]:gap-y-6 lg:[&>ul]:grid-cols-2'>
                        {SERVICES.map(service => (
                          <MegaMenuGroupItem
                            key={service.label}
                            href='#'
                            icon={service.icon}
                            iconStyle='boxed'
                            description={service.description}
                          >
                            {service.label}
                          </MegaMenuGroupItem>
                        ))}
                      </MegaMenuGroup>
                    </MegaMenuSection>
                  </MegaMenuCategoryPanel>
                ))}
              </MegaMenuCategories>
            </MegaMenuContent>
          </MegaMenuItem>
        </MegaMenuList>
      </MegaMenu>
    </div>
  );
}

export function MegaMenuFramedPromo() {
  return (
    <div className='relative mb-96 w-full'>
      <MegaMenu aria-label='Framed promo example'>
        <MegaMenuList>
          <MegaMenuItem>
            <MegaMenuTrigger>Services</MegaMenuTrigger>
            <MegaMenuContent layout='framed'>
              <MegaMenuSection>
                <MegaMenuGroups columns={3}>
                  {['Family', 'Money', 'Home'].map(title => (
                    <MegaMenuGroup key={title} title={title}>
                      {SERVICES.slice(0, 2).map(service => (
                        <MegaMenuGroupItem
                          key={service.label}
                          href='#'
                          icon={service.icon}
                          iconStyle='boxed'
                          description={service.description}
                        >
                          {service.label}
                        </MegaMenuGroupItem>
                      ))}
                    </MegaMenuGroup>
                  ))}
                </MegaMenuGroups>
              </MegaMenuSection>
              <MegaMenuPromo>
                <PromoCards />
              </MegaMenuPromo>
            </MegaMenuContent>
          </MegaMenuItem>
        </MegaMenuList>
      </MegaMenu>
    </div>
  );
}

export function MegaMenuDropdown() {
  return (
    <div className='relative mb-80 w-full'>
      <MegaMenu width='dropdown' aria-label='Dropdown example'>
        <MegaMenuList>
          <MegaMenuItem>
            <MegaMenuTrigger>Services</MegaMenuTrigger>
            <MegaMenuContent>
              <MegaMenuGroups columns={3} divided>
                <Groups />
              </MegaMenuGroups>
            </MegaMenuContent>
          </MegaMenuItem>
        </MegaMenuList>
      </MegaMenu>
    </div>
  );
}
