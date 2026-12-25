/*
 * Home page of a ministry, after UX4G's website templates 1 to 3, built from
 * the four ministry blocks, `PortalHeader` and `Footer`. The links to jobs and
 * tenders of template 1 are the `quickLinks` cards.
 */

interface IMinistryQuickLink {
  title: string;
  description: string;
  href: string;
  linkLabel: string;
}

export type { IMinistryQuickLink };
