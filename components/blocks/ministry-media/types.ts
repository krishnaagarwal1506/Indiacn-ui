interface IMinistryPhoto {
  id: string;
  title: string;
  /** What the picture shows. */
  alt: string;
  date: string;
  /** Picture. A placeholder is shown without one. */
  src?: string;
  /** Smaller picture for the grid. */
  thumbnail?: string;
}

interface IMinistryVideo {
  id: string;
  title: string;
  /** Page that plays the video, with captions. */
  href: string;
  date: string;
  /** Such as `4 min 12 sec`. */
  duration: string;
  thumbnail?: string;
}

export type { IMinistryPhoto, IMinistryVideo };
