import {
  Directive,
  ElementRef,
  input,
  OnDestroy,
  OnInit,
  ViewContainerRef,
  inject,
  Type,
  ComponentRef
} from '@angular/core';
import { Overlay, OverlayRef } from '@angular/cdk/overlay';
import { ComponentPortal } from '@angular/cdk/portal';
import { TourService } from '../tour.service';
import { TourStepConfig, TOUR_STEP_COMPONENT, TOUR_CONFIG } from '../tour.types';
import { TourStep } from '../tour-step/tour-step';
import { tourPosition } from '../tour-position';

@Directive({
  selector: '[ngsTourAnchor]',
})
export class TourAnchorDirective implements OnInit, OnDestroy {
  anchorId = input.required<string>({ alias: 'ngsTourAnchor' });

  private readonly elementRef = inject(ElementRef);
  private readonly tourService = inject(TourService);
  private readonly overlay = inject(Overlay);
  private readonly viewContainerRef = inject(ViewContainerRef);
  private readonly customStepComponent = inject(TOUR_STEP_COMPONENT, { optional: true });
  private readonly config = inject(TOUR_CONFIG, { optional: true });

  private overlayRef: OverlayRef | null = null;
  private componentRef: ComponentRef<any> | null = null;

  ngOnInit(): void {
    this.tourService.registerAnchor(this.anchorId(), this);
  }

  ngOnDestroy(): void {
    this.tourService.unregisterAnchor(this.anchorId());
    this.hideStep();
  }

  showStep(step: TourStepConfig): void {
    const currentOverlayRef = this.overlayRef;
    const currentComponentRef = this.componentRef;

    if (this.overlayRef === currentOverlayRef) {
      this.overlayRef = null;
      this.componentRef = null;
    }

    if (currentOverlayRef) {
      currentOverlayRef.dispose();
    }

    const rect = this.elementRef.nativeElement.getBoundingClientRect();
    const isVisible = (
      rect.top >= 0 &&
      rect.left >= 0 &&
      rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
      rect.right <= (window.innerWidth || document.documentElement.clientWidth)
    );

    if (!isVisible) {
      this.elementRef.nativeElement.scrollIntoView({
        behavior: 'instant' as any,
        block: 'center',
        inline: 'nearest'
      });
    }

    const timeout = 0;

    // Give time for scroll to finish before calculating coordinates for the backdrop
    setTimeout(() => {
      if (this.tourService.state() === 0) { // TourState.OFF
        return;
      }
      const rect = this.elementRef.nativeElement.getBoundingClientRect();
      const style = window.getComputedStyle(this.elementRef.nativeElement);
      const padding = step.padding ?? this.config?.padding ?? 4;

      const positionStrategy = tourPosition(this.overlay, this.elementRef.nativeElement, padding, step.position);

      this.overlayRef = this.overlay.create({
        positionStrategy,
        scrollStrategy: this.overlay.scrollStrategies.block(),
        hasBackdrop: false,
        panelClass: 'ngs-tour-step-overlay'
      });

      if (step.withBackdrop) {
        this.tourService.showBackdrop(rect, style.borderRadius, this.viewContainerRef, this.elementRef.nativeElement, padding, step.disableInteraction);
      }

      const componentType = (this.customStepComponent as Type<any>) || TourStep;
      const portal = new ComponentPortal(componentType, this.viewContainerRef);
      this.componentRef = this.overlayRef.attach(portal);

      const safeSetInput = (name: string, value: any) => {
        try {
          this.componentRef?.setInput(name, value);
        } catch (e) {
          // Ignore if input is not declared
        }
      };

      positionStrategy.positionChanges.subscribe(change => {
        safeSetInput('position', change.connectionPair);
      });

      const steps = this.tourService.steps();
      const index = this.tourService.currentStepIndex();
      const isFirst = index === 0;
      const isLast = index === steps.length - 1;

      safeSetInput('step', step);
      safeSetInput('isFirst', isFirst);
      safeSetInput('isLast', isLast);
      this.componentRef.changeDetectorRef.detectChanges();
      this.overlayRef.updatePosition();
    }, timeout);
  }

  async hideStep(): Promise<void> {
    const overlayRef = this.overlayRef;
    const componentRef = this.componentRef;

    if (this.overlayRef === overlayRef) {
      this.overlayRef = null;
      this.componentRef = null;
    }

    if (overlayRef) {
      const safeSetInput = (name: string, value: any) => {
        try {
          componentRef?.setInput(name, value);
        } catch (e) {
          // Ignore if input is not declared
        }
      };

      safeSetInput('animateEnterClass', false);
      safeSetInput('animateLeaveClass', true);

      await new Promise(resolve => setTimeout(resolve, 200));
      overlayRef.dispose();
    }
  }
}
