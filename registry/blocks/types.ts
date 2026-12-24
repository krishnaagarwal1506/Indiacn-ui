import type { ComponentType } from 'react';

/** One full-page state of a block, shown in the docs through an iframe. */
export interface IBlockScreen {
  /** URL segment: /blocks/<block>/<id>. */
  id: string;
  title: string;
  component: ComponentType;
  /** Height of the docs preview in pixels. */
  height?: number;
}

/** A block: an installable page or flow built from the UI components. */
export interface IBlock {
  /** Registry name, and file name under components/blocks and components/examples/blocks. */
  name: string;
  title: string;
  screens: IBlockScreen[];
}
