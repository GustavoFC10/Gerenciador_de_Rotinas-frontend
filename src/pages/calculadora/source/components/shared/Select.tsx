import type { SelectHTMLAttributes } from "react";

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label?: string;
};

export function Select({ label, className = "", ...props }: SelectProps) {
  return (
    <>
      {label ? <label htmlFor={props.id}>{label}</label> : null}
      <select className={`select ${className}`.trim()} {...props} />
    </>
  );
}
