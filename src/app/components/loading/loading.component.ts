import { Component, ElementRef, ViewChild } from '@angular/core';

@Component({
  selector: 'app-loading',
  imports: [],
  templateUrl: './loading.component.html',
  styleUrl: './loading.component.scss'
})
export class LoadingComponent {

  @ViewChild("popup", { static: true }) popup!: ElementRef<HTMLElement>;

  public handleActivateLoading() {
    this.popup.nativeElement.classList.add("content__loading__active");
  }

  public handleDeactivateLoading() {
    this.popup.nativeElement.classList.remove("content__loading__active");

  }
}
