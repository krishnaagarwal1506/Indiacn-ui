import {
  PREFERENCES,
  FREQUENCIES,
  MANDATORY,
  WHATSAPP_CONTENTS,
} from '@/components/blocks/notification-preferences/data';
import { NotificationPreferences } from '@/components/blocks/notification-preferences/notification-preferences';

/** Channels, frequency and services to be told about. Replace the sample data and handlers with your own. */
export default function Page() {
  return (
    <NotificationPreferences
      defaultValue={PREFERENCES}
      frequencies={FREQUENCIES}
      mandatory={MANDATORY}
      whatsappNumber='+91 98765 43210'
      whatsappContents={WHATSAPP_CONTENTS}
    />
  );
}
