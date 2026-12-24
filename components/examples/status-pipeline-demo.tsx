import { StatusPipeline, StatusPipelineStep } from '@/components/ui/status-pipeline';

export function StatusPipelineDefault() {
  return (
    <StatusPipeline aria-label='Application status'>
      <StatusPipelineStep status='completed' label='Submitted' description='30 Mar' />
      <StatusPipelineStep status='active' label='Verification' description='In progress' />
      <StatusPipelineStep label='Inspection' description='Est. 10 Apr' />
      <StatusPipelineStep label='Issued' description='Est. 20 Apr' />
    </StatusPipeline>
  );
}

export function StatusPipelineLabelPositions() {
  return (
    <div className='flex w-full flex-col gap-6'>
      {(['center', 'start'] as const).map(position => (
        <StatusPipeline
          key={position}
          labelPosition={position}
          aria-label={`Application status, labels at ${position}`}
        >
          <StatusPipelineStep status='completed' label='Submitted' description='30 Mar' />
          <StatusPipelineStep status='active' label='Verification' description='In progress' />
          <StatusPipelineStep label='Decision' description='Est. 18 Apr' />
          <StatusPipelineStep status='error' label='Fee payment' description='Overdue' />
        </StatusPipeline>
      ))}
    </div>
  );
}

export function StatusPipelineSmall() {
  return (
    <StatusPipeline size='s' aria-label='Application status'>
      <StatusPipelineStep hideLabel status='completed' label='Submitted' />
      <StatusPipelineStep hideLabel status='completed' label='Verification' />
      <StatusPipelineStep hideLabel status='active' label='Inspection' />
      <StatusPipelineStep hideLabel label='Decision' />
      <StatusPipelineStep hideLabel label='Issued' />
    </StatusPipeline>
  );
}

export function StatusPipelineVertical() {
  return (
    <div className='flex flex-wrap gap-16'>
      {(['m', 's'] as const).map(size => (
        <StatusPipeline
          key={size}
          orientation='vertical'
          size={size}
          className='w-56'
          aria-label={`Application status, size ${size}`}
        >
          <StatusPipelineStep status='completed' label='Submitted' description='30 Mar' />
          <StatusPipelineStep status='active' label='Verification' description='In progress' />
          <StatusPipelineStep label='Inspection' description='Est. 10 Apr' />
          <StatusPipelineStep label='Issued' description='Est. 20 Apr' />
        </StatusPipeline>
      ))}
    </div>
  );
}
