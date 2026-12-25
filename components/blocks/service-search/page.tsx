import {
  HEADER,
  CATEGORIES,
  POPULAR,
  FEATURED,
  QUIZ,
  SEARCH,
} from '@/components/blocks/service-search/data';
import { ServiceSearchHome } from '@/components/blocks/service-search/service-search-home';

/** Search for a service, or browse by category. Replace the sample data and handlers with your own. */
export default function Page() {
  return (
    <ServiceSearchHome
      header={HEADER}
      description='Search 3,000+ services, schemes and certificates'
      search={SEARCH}
      categories={CATEGORIES}
      featured={FEATURED}
      popular={POPULAR}
      help={QUIZ}
    />
  );
}
