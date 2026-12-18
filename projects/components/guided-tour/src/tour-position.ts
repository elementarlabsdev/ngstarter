import { Overlay } from '@angular/cdk/overlay';
import { PositionManager } from '@ngstarter-ui/components/overlay';
import { TourStepPosition } from './tour.types';

export function tourPosition(overlay: Overlay, anchor: Element, padding: number, preferred?: TourStepPosition) {
  const manager = new PositionManager();
  const offset = padding + 8;
  // Try the requested side and its opposite before moving a wide step above or below the anchor.
  const positions = [
    ...(preferred ? manager.build(preferred) : []),
    ...manager.build('below-center'),
    ...manager.build('after-center')
  ].map(position => {
    if (position.originY !== position.overlayY) {
      return { ...position, offsetY: position.originY === 'bottom' ? offset : -offset };
    }
    return { ...position, offsetX: position.originX === 'end' ? offset : -offset };
  });

  return overlay.position().flexibleConnectedTo(anchor)
    .withViewportMargin(12)
    .withFlexibleDimensions(false)
    .withPush(true)
    .withPositions(positions);
}
