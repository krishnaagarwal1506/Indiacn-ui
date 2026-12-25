/*
 * "About the ministry" and "Our ministers", after UX4G's website template 1,
 * redrawn with 3.4 tokens. The template puts names on top of photos; here the
 * text sits under the photo, where its contrast does not depend on the picture.
 */

interface IMinister {
  name: string;
  /** Office held, such as `Minister of State`. */
  role: string;
  /** Portrait. An icon is shown without one. */
  photo?: string;
  /** Profile page. */
  href?: string;
}

export type { IMinister };
