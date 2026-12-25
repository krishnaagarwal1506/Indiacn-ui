interface IGrievanceOfficer {
  /** Designation, such as "District Grievance Officer". */
  role: string;
  office: string;
  contact?: string;
  /** Makes `contact` a link, such as `tel:` or `mailto:`. */
  contactHref?: string;
  since?: string;
  /** Small print, such as the portal's rule on naming officers. */
  note?: string;
}

export type { IGrievanceOfficer };
