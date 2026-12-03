import type { InputHTMLAttributes } from "react";

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
};

export function Input({ label, className = "", ...props }: InputProps) {
  return (
    <>
      {label ? <label htmlFor={props.id}>{label}</label> : null}
      <input className={`input ${className}`.trim()} {...props} />
    </>
  );
}
