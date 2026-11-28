import * as React from 'react';
import { ChevronDown } from 'lucide-react';
import { field } from '@/components/admin/ui';
import { cx } from '@/lib/cx';

/** Native <select> (keeps full keyboard/screen-reader support) styled like the other fields. */
export const SelectField = React.forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement> & { wrapperClassName?: string }>(
  ({ className, wrapperClassName, children, ...props }, ref) => (
    <div className={cx('relative min-w-0 flex-1', wrapperClassName)}>
      <select ref={ref} className={cx(field, 'appearance-none pr-9', className)} {...props}>
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" aria-hidden />
    </div>
  )
);
SelectField.displayName = 'SelectField';
