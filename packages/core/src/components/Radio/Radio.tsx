import React, { createContext, useContext, useId } from 'react';
import { cn } from '../../lib/utils';
import { cva, type VariantProps } from 'class-variance-authority';
import { Tooltip, type TooltipProps } from '../Tooltip';

const radioVariants = cva('idsk-radio', {
  variants: {
    size: {
      default: '',
      sm: 'idsk-radio--sm',
    },
  },
  defaultVariants: {
    size: 'default',
  },
});

const RadioGroupContext = createContext(false);

export interface RadioProps
  extends
    Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'>,
    VariantProps<typeof radioVariants> {
  ref?: React.Ref<HTMLInputElement>;
  label: React.ReactNode;
  hint?: React.ReactNode;
  errorMessage?: React.ReactNode;
  containerClassName?: string;
  labelClassName?: string;
  tooltip?: TooltipProps;
  optional?: boolean;
}

function Radio({
  id,
  label,
  hint,
  errorMessage,
  required,
  optional = true,
  className,
  containerClassName,
  labelClassName,
  size,
  tooltip,
  ref,
  ...props
}: RadioProps) {
  const generatedId = useId();
  const radioId = id || generatedId;
  const hintId = `${radioId}-hint`;
  const errorId = `${radioId}-error`;
  const isInsideGroup = useContext(RadioGroupContext);

  // Mimo skupiny je predvolene povinný (required = true),
  // vnútri skupiny rešpektuje len explicitne zadaný prop `required`
  const isRequired = required ?? !isInsideGroup;
  const showOptional = !isRequired && !isInsideGroup && optional;

  const ariaDescribedBy = [props['aria-describedby'], hint ? hintId : null]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      className={cn(
        'idsk-radio-field',
        errorMessage && !isInsideGroup && 'idsk-radio-field--error',
        containerClassName,
      )}
    >
      <div className={cn(radioVariants({ size }))}>
        {/* eslint-disable-next-line jsx-a11y/role-supports-aria-props */}
        <input
          {...props}
          ref={ref}
          type="radio"
          id={radioId}
          required={isRequired}
          aria-invalid={errorMessage ? 'true' : undefined}
          aria-describedby={ariaDescribedBy || undefined}
          aria-errormessage={errorMessage ? errorId : undefined}
          className={cn('idsk-radio__input', className)}
        />

        <div className="idsk-radio__label-wrapper">
          <label htmlFor={radioId} className={cn('idsk-radio__label', labelClassName)}>
            <span>{label}</span>
            {isRequired ? (
              <span aria-hidden="true" className="idsk-radio__required">
                *
              </span>
            ) : (
              showOptional && <span className="idsk-radio__optional">(nepovinné)</span>
            )}
          </label>
          {tooltip && <Tooltip {...tooltip} />}
        </div>

        {hint && (
          <div id={hintId} className="idsk-radio__hint">
            {hint}
          </div>
        )}
      </div>

      {errorMessage && (
        <div id={errorId} className="idsk-radio__error-message" role="alert">
          {errorMessage}
        </div>
      )}
    </div>
  );
}

export interface RadioGroupProps {
  legend: React.ReactNode;
  hint?: React.ReactNode;
  errorMessage?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  required?: boolean;
  optional?: boolean;
  tooltip?: TooltipProps;
}

const RadioGroup: React.FC<RadioGroupProps> = ({
  legend,
  hint,
  errorMessage,
  children,
  className,
  required = true,
  optional = true,
  tooltip,
}) => {
  const generatedId = useId();
  const hintId = `${generatedId}-hint`;
  const errorId = `${generatedId}-error`;

  return (
    <div
      className={cn(
        'idsk-radio-group-field',
        errorMessage && 'idsk-radio-group-field--error',
        className,
      )}
    >
      <fieldset
        className="idsk-radio-group"
        aria-invalid={errorMessage ? 'true' : undefined}
        aria-describedby={hint ? hintId : undefined}
        aria-errormessage={errorMessage ? errorId : undefined}
      >
        <legend className="idsk-radio-group__legend">
          <span className="idsk-radio-group__legend-content">
            {legend}
            {required ? (
              <span aria-hidden="true" className="idsk-radio__required">
                *
              </span>
            ) : (
              optional && <span className="idsk-radio__optional">(nepovinné)</span>
            )}
            {tooltip && <Tooltip {...tooltip} />}
          </span>
        </legend>

        {hint && (
          <div id={hintId} className="idsk-radio-group__hint">
            {hint}
          </div>
        )}

        <RadioGroupContext.Provider value={true}>
          <div className="idsk-radio-group__items">{children}</div>
        </RadioGroupContext.Provider>

        {errorMessage && (
          <div id={errorId} className="idsk-radio-group__error-message" role="alert">
            {errorMessage}
          </div>
        )}
      </fieldset>
    </div>
  );
};

export { Radio, RadioGroup };
