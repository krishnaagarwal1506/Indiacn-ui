import {
  EscalationLevel,
  EscalationLevels,
  EscalationPath,
  EscalationPathDescription,
  EscalationPathTitle,
} from '@/components/ui/escalation-path';

export function EscalationPathDefault() {
  return (
    <EscalationPath className='max-w-xl'>
      <EscalationPathTitle>Escalation path</EscalationPathTitle>
      <EscalationPathDescription>
        Your grievance moves up a level if it is not resolved in time.
      </EscalationPathDescription>
      <EscalationLevels aria-label='Escalation path'>
        <EscalationLevel
          level={1}
          officer='District Grievance Officer'
          office='Revenue Department, Pune'
          due='14 Apr 2026'
          status='current'
        />
        <EscalationLevel level={2} officer='State Appellate Authority'>
          Takes over if level 1 misses its due date.
        </EscalationLevel>
        <EscalationLevel level={3} officer='CPGRAMS (national portal)'>
          Final escalation level.
        </EscalationLevel>
      </EscalationLevels>
    </EscalationPath>
  );
}

export function EscalationPathEscalated() {
  return (
    <EscalationLevels aria-label='Escalation of GRV-2026-MH-04127' className='w-full max-w-xl'>
      <EscalationLevel
        level={1}
        officer='District Grievance Officer'
        office='Revenue Department, Pune'
        due='14 Apr 2026'
        status='completed'
        statusLabel='Not resolved in time'
      />
      <EscalationLevel
        level={2}
        officer='State Appellate Authority'
        office='Revenue Department, Mumbai'
        due='29 Apr 2026'
        status='current'
      />
      <EscalationLevel level={3} officer='CPGRAMS (national portal)' />
    </EscalationLevels>
  );
}
