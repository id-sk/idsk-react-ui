import { cva, type VariantProps } from 'class-variance-authority';
import { Label } from 'radix-ui';

import React, { useId, useState } from 'react';

import { cn } from '../../lib/utils';
import AsteriskIcon from '../../assets/icons/AsteriskIcon.tsx';
import WarningIcon from '../../assets/icons/WarningIcon.tsx';
import { Tooltip, type TooltipProps } from '../Tooltip';

const textareaVariants = cva('idsk-textarea', {
  variants: {
    variant: {
      default: 'idsk-textarea--default',
      error: 'idsk-textarea--error',
    },
  },
  defaultVariants: {
    variant: 'default',
  },
});

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement>,
    VariantProps<typeof textareaVariants> {
  ref?: React.Ref<HTMLTextAreaElement>;
  label?: string;
  subheading?: string;
  required?: boolean;
  optional?: boolean;
  description?: string;
  disabled?: boolean;
  errorDescription?: string;
  tooltip?: TooltipProps;
  maxLength?: number;
}

/**
 * Komponent Textarea na viacriadkový vstup textu.
 */
function Textarea({
  className,
  variant,
  label,
  subheading,
  id,
  required = true,
  optional = true,
  description,
  disabled,
  errorDescription,
  tooltip,
  maxLength,
  value,
  defaultValue,
  onChange,
  ref,
  ...props
}: TextareaProps) {
  const generatedId = useId();
  const textareaId = id || generatedId;
  const hintId = `${textareaId}-hint`;
  const errorId = `${textareaId}-error`;
  const counterSrId = `${textareaId}-counter-sr`;
  const subheadingId = `${textareaId}-subheading`;

  // Chybový stav nastane buď cez variant="error", alebo zadaním errorDescription
  const isError = variant === 'error' || Boolean(errorDescription);
  const effectiveVariant = isError ? 'error' : variant;

  // For uncontrolled usage, track char count via state; for controlled, derive from value directly.
  const [uncontrolledCount, setUncontrolledCount] = useState(
    () => String(defaultValue ?? '').length,
  );

  const charCount = value !== undefined ? String(value).length : uncontrolledCount;

  const handleOnChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (value === undefined) {
      setUncontrolledCount(event.target.value.length);
    }
    onChange?.(event);
  };

  const ariaDescribedByParts = [
    subheading ? subheadingId : null,
    description ? hintId : null,
    maxLength !== undefined ? counterSrId : null,
  ].filter(Boolean) as string[];

  const ariaDescribedBy =
    ariaDescribedByParts.length > 0 ? ariaDescribedByParts.join(' ') : undefined;

  return (
    <div
      className={cn(
        'idsk-textarea-container',
        isError && 'idsk-textarea-container--error',
      )}
    >
      {label && (
        <div className="idsk-textarea__label">
          <div className="idsk-textarea__label-row">
            <Label.Root htmlFor={textareaId} className="idsk-textarea__label-text">
              <span>{label}</span>
              {required ? (
                <span className="idsk-textarea__label-required" aria-hidden={true}>
                  <AsteriskIcon size={8} />
                </span>
              ) : (
                optional && <span className="idsk-textarea__label-not-required">(nepovinné)</span>
              )}
            </Label.Root>
            {tooltip && <Tooltip {...tooltip} />}
          </div>
        </div>
      )}

      {subheading && (
        <span id={subheadingId} className="idsk-textarea__subheading">
          {subheading}
        </span>
      )}

      <div className={cn('idsk-textarea__wrapper')}>
        <textarea
          id={textareaId}
          className={cn(textareaVariants({ variant: effectiveVariant, className }))}
          ref={ref}
          required={required}
          disabled={disabled}
          maxLength={maxLength}
          onChange={handleOnChange}
          value={value}
          defaultValue={defaultValue}
          {...props}
          aria-invalid={isError ? true : undefined}
          aria-describedby={ariaDescribedBy}
          aria-errormessage={isError && errorDescription ? errorId : undefined}
        />

        {isError && (
          <span className="idsk-textarea__wrapper__error-icon">
            <WarningIcon size={20} />
          </span>
        )}

        {maxLength !== undefined && (
          <>
            <span className="idsk-character-count" aria-hidden="true">
              {charCount}/{maxLength}
            </span>
            <span id={counterSrId} className="idsk-character-count-sr sr-only" aria-live="polite">
              Napísaných {charCount} znakov z maximálne {maxLength}.
            </span>
          </>
        )}
      </div>

      {(description || (isError && errorDescription)) && (
        <div className="idsk-textarea__footer">
          <div className="idsk-textarea__footer-left">
            {description && (
              <span id={hintId} className="idsk-textarea__description">
                {description}
              </span>
            )}

            {isError && errorDescription && (
              <span id={errorId} className="idsk-textarea__error-description" role="alert">
                {errorDescription}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export { Textarea, textareaVariants };