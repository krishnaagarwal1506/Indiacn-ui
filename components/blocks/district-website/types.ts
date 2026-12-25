import type { ReactNode } from 'react';

interface IDistrictFact {
  label: string;
  value: string;
}

interface IDistrictOffice {
  id: string;
  name: string;
  /** Post of the person in charge. */
  officer: string;
  address: string;
  phone: string;
}

interface IPlace {
  title: string;
  description: string;
  href: string;
  /** Such as `24 km from the district headquarters`. */
  distance: string;
  /** Picture with its own `alt`, such as a Next.js `Image`. */
  image: ReactNode;
}

export type { IDistrictFact, IDistrictOffice, IPlace };
