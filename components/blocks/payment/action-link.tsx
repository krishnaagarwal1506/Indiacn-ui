import { Button } from '@/components/ui/button';

interface IActionLinkProps {
  href: string | undefined;
  children: string;
  variant?: 'filled' | 'outline' | 'text';
  download?: boolean;
}

/** A link that looks like a button, or nothing without an `href`. */
function ActionLink({ href, children, variant = 'filled', download }: IActionLinkProps) {
  if (!href) return null;
  return (
    <Button asChild size='l' variant={variant}>
      <a href={href} download={download}>
        {children}
      </a>
    </Button>
  );
}

export { ActionLink };
