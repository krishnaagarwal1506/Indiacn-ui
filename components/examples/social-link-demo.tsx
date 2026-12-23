import { SocialLink, SocialLinkList } from '@/components/ui/social-link';

const PROFILES = [
  { platform: 'facebook', href: 'https://www.facebook.com' },
  { platform: 'x', href: 'https://x.com' },
  { platform: 'instagram', href: 'https://www.instagram.com' },
  { platform: 'youtube', href: 'https://www.youtube.com' },
  { platform: 'linkedin', href: 'https://www.linkedin.com' },
  { platform: 'github', href: 'https://github.com' },
  { platform: 'whatsapp', href: 'https://www.whatsapp.com' },
] as const;

const VARIANTS = ['filled', 'outline', 'tonal'] as const;

export function SocialLinkDefault() {
  return (
    <SocialLinkList aria-label='Follow us'>
      {PROFILES.map(profile => (
        <SocialLink key={profile.platform} {...profile} />
      ))}
    </SocialLinkList>
  );
}

export function SocialLinkBrand() {
  return (
    <SocialLinkList aria-label='Follow us'>
      {PROFILES.map(profile => (
        <SocialLink key={profile.platform} color='brand' {...profile} />
      ))}
    </SocialLinkList>
  );
}

export function SocialLinkVariants() {
  return (
    <div className='flex flex-col gap-4'>
      {VARIANTS.map(variant => (
        <SocialLinkList key={variant} aria-label={`Follow us, ${variant}`}>
          {PROFILES.map(profile => (
            <SocialLink key={profile.platform} variant={variant} color='brand' {...profile} />
          ))}
        </SocialLinkList>
      ))}
    </div>
  );
}

export function SocialLinkSizes() {
  return (
    <div className='flex items-center gap-3'>
      <SocialLink platform='youtube' href='https://www.youtube.com' variant='outline' size='s' />
      <SocialLink platform='youtube' href='https://www.youtube.com' variant='outline' size='m' />
      <SocialLink platform='youtube' href='https://www.youtube.com' variant='outline' size='l' />
      <SocialLink
        platform='youtube'
        href='https://www.youtube.com'
        variant='outline'
        shape='square'
      />
    </div>
  );
}

export function SocialLinkInverse() {
  return (
    <div className='bg-inverse rounded-md p-4'>
      <SocialLinkList aria-label='Follow us'>
        {PROFILES.map(profile => (
          <SocialLink key={profile.platform} color='inverse' {...profile} />
        ))}
      </SocialLinkList>
    </div>
  );
}
