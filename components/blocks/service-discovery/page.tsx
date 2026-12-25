import {
  HEADER,
  SEARCH,
  CATEGORIES,
  FEATURED,
  QUIZ,
  POPULAR,
  RECOMMENDED,
} from '@/components/blocks/service-discovery/data';
import { ServiceDiscoveryHome } from '@/components/blocks/service-discovery/service-discovery-home';

/** Home page of a service portal. Replace the sample data and handlers with your own. */
export default function Page() {
  return (
    <ServiceDiscoveryHome
      header={HEADER}
      description='Search 3,000+ services, schemes and certificates'
      search={SEARCH}
      categories={CATEGORIES}
      featured={FEATURED}
      popular={POPULAR}
      recommended={RECOMMENDED}
      help={QUIZ}
    />
  );
}
