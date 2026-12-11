export interface RectBox {
  top: number;
  left: number;
  width: number;
  height: number;
}

export interface CoachCardLayout {
  top: number;
  left: number;
  width: number;
  placement: 'below' | 'above' | 'pinned-bottom' | 'pinned-top' | 'center';
}

export function clampSpotlightRect(
  raw: RectBox,
  viewportWidth: number,
  viewportHeight: number,
  pad = 6
): RectBox {
  const top = Math.max(4, Math.min(viewportHeight - 16, raw.top - pad));
  const left = Math.max(4, Math.min(viewportWidth - 16, raw.left - pad));
  const right = Math.min(viewportWidth - 4, raw.left + raw.width + pad);
  const bottom = Math.min(viewportHeight - 4, raw.top + raw.height + pad);
  return {
    top,
    left,
    width: Math.max(12, right - left),
    height: Math.max(12, bottom - top),
  };
}

export function computeCoachCardLayout(params: {
  spotlight: RectBox | null;
  viewportWidth: number;
  viewportHeight: number;
  cardHeight: number;
  maxCardWidth?: number;
  gap?: number;
  safeTop?: number;
  safeBottom?: number;
  sideMargin?: number;
}): CoachCardLayout {
  const {
    spotlight,
    viewportWidth,
    viewportHeight,
    cardHeight,
    maxCardWidth = 480,
    gap = 14,
    safeTop = 14,
    safeBottom = 16,
    sideMargin = 12,
  } = params;

  const width = Math.min(maxCardWidth, Math.max(260, viewportWidth - sideMargin * 2));
  const clampedCardHeight = Math.min(cardHeight, Math.max(120, viewportHeight - safeTop - safeBottom));

  if (!spotlight) {
    return {
      top: Math.max(safeTop, Math.round((viewportHeight - clampedCardHeight) / 2)),
      left: Math.round((viewportWidth - width) / 2),
      width,
      placement: 'center',
    };
  }

  // Horizontal alignment: centered on mobile, anchored near spotlight on wider screens
  const left =
    viewportWidth < 768
      ? Math.round((viewportWidth - width) / 2)
      : Math.round(
          Math.max(
            sideMargin,
            Math.min(
              viewportWidth - width - sideMargin,
              spotlight.left + spotlight.width / 2 - width / 2
            )
          )
        );

  const spaceBelow = viewportHeight - (spotlight.top + spotlight.height) - gap - safeBottom;
  const spaceAbove = spotlight.top - gap - safeTop;

  if (spaceBelow >= clampedCardHeight) {
    return {
      top: Math.round(spotlight.top + spotlight.height + gap),
      left,
      width,
      placement: 'below',
    };
  }

  if (spaceAbove >= clampedCardHeight) {
    return {
      top: Math.round(spotlight.top - clampedCardHeight - gap),
      left,
      width,
      placement: 'above',
    };
  }

  // Large target element: pin to whichever edge leaves maximum breathing room without clipping
  if (spaceAbove > spaceBelow) {
    return {
      top: safeTop,
      left,
      width,
      placement: 'pinned-top',
    };
  }

  return {
    top: Math.max(safeTop, Math.round(viewportHeight - clampedCardHeight - safeBottom)),
    left,
    width,
    placement: 'pinned-bottom',
  };
}
