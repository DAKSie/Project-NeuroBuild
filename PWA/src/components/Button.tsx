import type { ButtonHTMLAttributes } from 'react';
import { buttonClass, type Variant } from './buttonClass';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant };

export function Button({ variant = 'primary', className = '', ...rest }: Props) {
  return <button type="button" className={`${buttonClass(variant)} ${className}`} {...rest} />;
}
