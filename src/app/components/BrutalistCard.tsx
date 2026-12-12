// From Uiverse.io by craig_8499 - https://uiverse.io/craig_8499/nervous-dodo-39
// MIT License, Copyright (c) craig_8499 (Cosmodo)
//
// Adapted to this React + Tailwind project. Every class and keyframe is
// prefixed with `uv-brut-` so it cannot collide with the store's own styles;
// the 3D flip on :active plus the hover tilt/scanline/noise remain, while the
// original icon panel at the top of the card was removed on request.
import { type ReactNode } from 'react';
import './BrutalistCard.css';

type BrutalistCardProps = {
  title: string;
  price: ReactNode;
  description?: ReactNode;
  /** Text on the black "added" face shown while the card is pressed. */
  backLabel?: string;
  /** Text inside the bottom action bar. */
  actionLabel?: string;
  badge?: ReactNode;
  active?: boolean;
  onClick?: () => void;
  /** Extra page content (features, badges, etc.) rendered above the action bar. */
  children?: ReactNode;
  className?: string;
};

export function BrutalistCard({
  title,
  price,
  description,
  backLabel = 'ADDED TO CART',
  actionLabel = 'ADD TO CART',
  badge,
  active = false,
  onClick,
  children,
  className = '',
}: BrutalistCardProps) {
  const interactive = Boolean(onClick);

  return (
    <div
      className={`uv-brut-card ${active ? 'uv-brut-card--active' : ''} ${className}`}
      {...(interactive
        ? {
            role: 'button' as const,
            tabIndex: 0,
            onClick,
            onKeyDown: (event: React.KeyboardEvent<HTMLDivElement>) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                onClick?.();
              }
            },
          }
        : {})}
    >
      <div className="uv-brut-card__inner">
        <div className="uv-brut-card__front">
          <div className="uv-brut-card__scanlines" />
          <div className="uv-brut-card__noise" />
          <div className="uv-brut-card__content">
            <div className="uv-brut-card__product-title">
              <span>{title}</span>
              {badge ? <span className="uv-brut-card__badge">{badge}</span> : null}
            </div>
            <div className="uv-brut-card__product-price">{price}</div>
            {description ? <div className="uv-brut-card__product-description">{description}</div> : null}
            {children}
            <div className="uv-brut-card__buy-button">
              <div>{actionLabel}</div>
            </div>
          </div>
        </div>
        <div className="uv-brut-card__back">
          <div className="uv-brut-card__added-text">{price}</div>
          <div className="uv-brut-card__added-subtext">{backLabel}</div>
        </div>
      </div>
    </div>
  );
}

export default BrutalistCard;
