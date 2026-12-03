import type { HTMLAttributes } from "react";

type CardProps = HTMLAttributes<HTMLDivElement> & {
  title?: string;
};

export function Card({ title, className = "", children, ...props }: CardProps) {
  return (
    <div className={`card ${className}`.trim()} {...props}>
      {title ? <div className="card-title">{title}</div> : null}
      {children}
    </div>
  );
}
