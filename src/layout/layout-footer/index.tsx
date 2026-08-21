import { usePreferencesStore } from '~/store';
import { cn } from '~/utils';

interface LayoutFooterProps {
  className?: string;
}
export default function LayoutFooter({ className }: LayoutFooterProps) {
  const { enableFooter, companyName, companyWebsite, copyrightDate, ICPNumber, ICPLink } =
    usePreferencesStore();
  if (!enableFooter) return null;

  const year = copyrightDate || new Date().getFullYear();
  const brand = companyName || import.meta.env.VITE_GLOB_APP_TITLE || 'WMS Admin';

  return (
    <footer
      className={cn(
        'h-10 flex flex-wrap items-center justify-center text-xs md:text-sm text-colorTextSecondary',
        className,
      )}
    >
      {ICPNumber ? (
        <span>
          <a href={ICPLink} rel="noreferrer noopener" target="_blank">
            {ICPNumber}
          </a>
          &nbsp;
        </span>
      ) : null}
      Copyright &copy;&nbsp;
{year}
&nbsp;
{companyWebsite ? (
        <a href={companyWebsite} rel="noreferrer noopener" target="_blank">
          {brand}
        </a>
      ) : (
        <span>{brand}</span>
      )}
      &nbsp;All rights reserved
    </footer>
  );
}
