import { NotificationRow } from '@/components/blocks/citizen-profile/notification-row';
import { ProfileCard } from '@/components/blocks/citizen-profile/profile-card';
import { SectionTitle } from '@/components/blocks/portal-shell/titles';

import type {
  INotificationChannel,
  TActionResult,
} from '@/components/blocks/citizen-profile/types';

interface INotificationSettingsProps {
  channels: INotificationChannel[];
  onChange: (id: string, enabled: boolean) => TActionResult | Promise<TActionResult>;
}

/** One switch per channel. */
function NotificationSettings({ channels, onChange }: INotificationSettingsProps) {
  return (
    <ProfileCard>
      <SectionTitle>Notification preferences</SectionTitle>
      <ul role='list' className='m-0 list-none p-0'>
        {channels.map(channel => (
          <NotificationRow key={channel.id} channel={channel} onChange={onChange} />
        ))}
      </ul>
    </ProfileCard>
  );
}

export { NotificationSettings };
