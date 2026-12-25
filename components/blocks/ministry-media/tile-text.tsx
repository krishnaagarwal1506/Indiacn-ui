import { Body2, Label2 } from '@/components/ui/typography';

/** Title and date under a picture. */
function TileText({ title, note }: { title: string; note: string }) {
  return (
    <div className='flex flex-col gap-1 p-3'>
      <Body2 className='text-neutral font-medium group-hover/tile:underline'>{title}</Body2>
      <Label2 className='text-neutral-700'>{note}</Label2>
    </div>
  );
}

export { TileText };
