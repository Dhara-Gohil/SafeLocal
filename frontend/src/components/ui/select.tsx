import * as DropdownMenuPrimitive from '@radix-ui/react-dropdown-menu';
import { Check, ChevronDown } from 'lucide-react';
import { cn } from '../../lib/utils';

export interface SelectOption<T extends string | number = string> {
  value: T;
  label: string;
  disabled?: boolean;
}

export interface SelectProps<T extends string | number = string> {
  value: T;
  onValueChange: (value: T) => void;
  options: readonly SelectOption<T>[];
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  contentClassName?: string;
  variant?: 'default' | 'ghost';
  'aria-label'?: string;
}

function Select<T extends string | number = string>({
  value,
  onValueChange,
  options,
  placeholder = 'Select...',
  disabled = false,
  className,
  contentClassName,
  variant = 'default',
  'aria-label': ariaLabel,
}: SelectProps<T>) {
  const selectedOption = options.find((opt) => opt.value === value);
  const stringValue = String(value);

  const handleValueChange = (next: string) => {
    const matched = options.find((opt) => String(opt.value) === next);
    if (matched) {
      onValueChange(matched.value);
    }
  };

  return (
    <DropdownMenuPrimitive.Root>
      <DropdownMenuPrimitive.Trigger
        type="button"
        disabled={disabled}
        aria-label={ariaLabel}
        className={cn(
          'inline-flex items-center justify-between gap-2 text-left transition-colors focus:outline-none disabled:cursor-not-allowed disabled:opacity-50',
          variant === 'default' &&
            'rounded-lg border border-outline-variant bg-surface px-3 py-2 text-body-md text-on-surface hover:border-outline focus:border-primary',
          variant === 'ghost' && 'bg-transparent text-label-lg text-primary',
          className
        )}
      >
        <span className="truncate">{selectedOption ? selectedOption.label : placeholder}</span>
        <ChevronDown className="h-4 w-4 shrink-0 opacity-70" />
      </DropdownMenuPrimitive.Trigger>

      <DropdownMenuPrimitive.Portal>
        <DropdownMenuPrimitive.Content
          align="start"
          sideOffset={6}
          className={cn(
            'z-50 min-w-[max(8rem,var(--radix-dropdown-menu-trigger-width))] overflow-hidden rounded-xl border border-outline-variant bg-surface-lowest p-1.5 text-on-surface shadow-lg',
            contentClassName
          )}
        >
          <DropdownMenuPrimitive.RadioGroup value={stringValue} onValueChange={handleValueChange}>
            {options.map((opt) => (
              <DropdownMenuPrimitive.RadioItem
                key={String(opt.value)}
                value={String(opt.value)}
                disabled={opt.disabled}
                className={cn(
                  'relative flex cursor-pointer select-none items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-body-md text-on-surface outline-none transition-colors hover:bg-surface-low focus:bg-surface-low data-[state=checked]:bg-surface-low data-[state=checked]:font-medium data-[state=checked]:text-primary data-[disabled]:pointer-events-none data-[disabled]:opacity-50'
                )}
              >
                <span className="truncate">{opt.label}</span>
                <DropdownMenuPrimitive.ItemIndicator>
                  <Check className="h-4 w-4 shrink-0 text-primary" />
                </DropdownMenuPrimitive.ItemIndicator>
              </DropdownMenuPrimitive.RadioItem>
            ))}
          </DropdownMenuPrimitive.RadioGroup>
        </DropdownMenuPrimitive.Content>
      </DropdownMenuPrimitive.Portal>
    </DropdownMenuPrimitive.Root>
  );
}

export { Select };
