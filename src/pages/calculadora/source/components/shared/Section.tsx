import type { HTMLAttributes } from 'react'

type SectionProps = HTMLAttributes<HTMLElement> & {
  title?: string
}

export function Section({
  title,
  className = '',
  children,
  ...props
}: SectionProps) {
  return (
    <section className={`section ${className}`.trim()} {...props}>
      {title ? <h2>{title}</h2> : null}
      {children}
    </section>
  )
}
