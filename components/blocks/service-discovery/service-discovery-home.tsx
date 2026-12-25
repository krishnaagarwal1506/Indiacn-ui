import { ServiceCardSection } from '@/components/blocks/service-search/service-card';
import {
  type IServiceSearchHomeProps,
  ServiceSearchHome,
} from '@/components/blocks/service-search/service-search-home';

import type { IService } from '@/components/blocks/service-search/types';

interface IServiceDiscoveryHomeProps extends Omit<IServiceSearchHomeProps, 'children'> {
  /** Services picked for the signed-in person. */
  recommended?: {
    /** Such as "Recommended for Ramesh Kumar". */
    title: string;
    /** Say what the list is based on. */
    description: string;
    services: IService[];
  };
}

/** Portal home: search, categories, a featured scheme, popular and recommended services. */
function ServiceDiscoveryHome({ recommended, ...props }: IServiceDiscoveryHomeProps) {
  return (
    <ServiceSearchHome {...props}>
      {recommended && <ServiceCardSection {...recommended} />}
    </ServiceSearchHome>
  );
}

export type { IServiceDiscoveryHomeProps };
export { ServiceDiscoveryHome };
