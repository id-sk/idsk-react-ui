import React, { createContext, useContext, useEffect, useId, useRef } from 'react';
import { cn } from '../../lib/utils';
import { cva, type VariantProps } from 'class-variance-authority';
import CheckIcon from '../../assets/icons/CheckIcon.tsx';
import RemoveIcon from '../../assets/icons/RemoveIcon.tsx';
import { Tooltip, type TooltipProps } from '../Tooltip';

const checkboxVariants = cva('idsk-checkbox', {
  variants: {
    size: {
      default: '',
      sm: 'idsk-checkbox--sm',
    },
  },
  defaultVariants: {
    size: 'default',
  },
});

const CheckboxGroupContext = createContext(false);

export interface CheckboxProps
  extends
    Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'>,
    VariantProps<typeof checkboxVariants> {
  ref?: React.Ref<HTMLInputElement>;
  label: React.ReactNode;
  hint?: React.ReactNode;
  errorMessage?: React.ReactNode;
  containerClassName?: string;
  labelClassName?: string;
  tooltip?: TooltipProps;
  indeterminate?: boolean;
  optional?: boolean;
}

function Checkbox({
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
  indeterminate,
  checked,
  ref,
  ...props
}: CheckboxProps) {
  const generatedId = useId();
  const checkboxId = id || generatedId;
  const hintId = `${checkboxId}-hint`;
  const errorId = `${checkboxId}-error`;
  const internalRef = useRef<HTMLInputElement>(null);
  const isInsideGroup = useContext(CheckboxGroupContext);

  // Mimo skupiny je predvolene povinný (required = true),
  // vnútri skupiny rešpektuje len explicitne zadaný prop `required`
  const isRequired = required ?? !isInsideGroup;
  const showOptional = !isRequired && !isInsideGroup && optional;

  useEffect(() => {
    const element = internalRef.current;
    if (element) {
      element.indeterminate = !!indeterminate;
    }
  }, [indeterminate]);

  const setRefs = (node: HTMLInputElement | null) => {
    internalRef.current = node;
    if (typeof ref === 'function') {
      ref(node);
    } else if (ref) {
      ref.current = node;
    }
  };

  const ariaDescribedBy = [props['aria-describedby'], hint ? hintId : null]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      className={cn(
        'idsk-checkbox-field',
        errorMessage && !isInsideGroup && 'idsk-checkbox-field--error',
        containerClassName,
      )}
    >
      <div className={cn(checkboxVariants({ size }))}>
        <input
          {...props}
          ref={setRefs}
          type="checkbox"
          id={checkboxId}
          required={isRequired}
          checked={checked}
          aria-invalid={errorMessage ? 'true' : undefined}
          aria-describedby={ariaDescribedBy || undefined}
          aria-errormessage={errorMessage ? errorId : undefined}
          className={cn('idsk-checkbox__input', className)}
        />

        <div className="idsk-checkbox__label-wrapper">
          <label htmlFor={checkboxId} className={cn('idsk-checkbox__label', labelClassName)}>
            <span>{label}</span>
            {isRequired ? (
              <span aria-hidden="true" className="idsk-checkbox__required">
                *
              </span>
            ) : (
              showOptional && <span className="idsk-checkbox__optional">(nepovinné)</span>
            )}
          </label>
          {tooltip && <Tooltip {...tooltip} />}
        </div>

        <span
          aria-hidden="true"
          className="idsk-checkbox__indicator idsk-checkbox__indicator--check"
        >
          <CheckIcon size={size === 'sm' ? 16 : 25} />
        </span>
        <span
          aria-hidden="true"
          className="idsk-checkbox__indicator idsk-checkbox__indicator--indeterminate"
        >
          <RemoveIcon size={size === 'sm' ? 16 : 25} />
        </span>

        {hint && (
          <div id={hintId} className="idsk-checkbox__hint">
            {hint}
          </div>
        )}
      </div>

      {errorMessage && (
        <div id={errorId} className="idsk-checkbox__error-message" role="alert">
          {errorMessage}
        </div>
      )}
    </div>
  );
}

export interface CheckboxGroupProps {
  legend: React.ReactNode;
  hint?: React.ReactNode;
  errorMessage?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  required?: boolean;
  optional?: boolean;
  tooltip?: TooltipProps;
}

const CheckboxGroup: React.FC<CheckboxGroupProps> = ({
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
        'idsk-checkbox-group-field',
        errorMessage && 'idsk-checkbox-group-field--error',
        className,
      )}
    >
      <fieldset
        className="idsk-checkbox-group"
        aria-invalid={errorMessage ? 'true' : undefined}
        aria-describedby={hint ? hintId : undefined}
        aria-errormessage={errorMessage ? errorId : undefined}
      >
        <legend className="idsk-checkbox-group__legend">
          <span className="idsk-checkbox-group__legend-content">
            {legend}
            {required ? (
              <span aria-hidden="true" className="idsk-checkbox__required">
                *
              </span>
            ) : (
              optional && <span className="idsk-checkbox__optional">(nepovinné)</span>
            )}
            {tooltip && <Tooltip {...tooltip} />}
          </span>
        </legend>

        {hint && (
          <div id={hintId} className="idsk-checkbox-group__hint">
            {hint}
          </div>
        )}

        <CheckboxGroupContext.Provider value={true}>
          <div className="idsk-checkbox-group__items">{children}</div>
        </CheckboxGroupContext.Provider>

        {errorMessage && (
          <div id={errorId} className="idsk-checkbox-group__error-message" role="alert">
            {errorMessage}
          </div>
        )}
      </fieldset>
    </div>
  );
};

export { Checkbox, CheckboxGroup };
