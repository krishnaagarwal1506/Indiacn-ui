'use client';

import { BASE } from '@/components/blocks/inspection-slot/data';
import { InspectionSlot } from '@/components/blocks/inspection-slot/inspection-slot';
import { type ITimeSlotValue } from '@/components/ui/time-slot';

export { default as InspectionSlotNotification } from '@/components/blocks/inspection-slot/page';

const SLOT: ITimeSlotValue = { date: new Date(2026, 3, 16), time: '11:00' };

export function InspectionSlotNotificationFull() {
  return <InspectionSlot {...BASE} layout='full' />;
}

export function InspectionSlotSelection() {
  return <InspectionSlot {...BASE} initialStep='slot' initialSlot={SLOT} />;
}

export function InspectionSlotConfirmation() {
  return <InspectionSlot {...BASE} initialStep='confirm' initialSlot={SLOT} />;
}

export function InspectionSlotConfirmed() {
  return (
    <InspectionSlot
      {...BASE}
      initialStep='confirmed'
      initialSlot={SLOT}
      initialReference='INSP-2026-MH-04127'
    />
  );
}

export function InspectionSlotReschedule() {
  return <InspectionSlot {...BASE} initialStep='reschedule' initialSlot={SLOT} />;
}

export function InspectionSlotAutoScheduled() {
  return <InspectionSlot {...BASE} officerSlot={SLOT} />;
}
