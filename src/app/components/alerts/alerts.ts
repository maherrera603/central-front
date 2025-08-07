import { AfterViewInit, Component, ElementRef, OnInit, ViewChild } from '@angular/core';

@Component({
  selector: 'app-alerts',
  imports: [],
  templateUrl: './alerts.html',
  styleUrl: './alerts.scss'
})
export class Alerts  {
  @ViewChild("contentAlert", { static:true }) contentAlert!: ElementRef<HTMLElement>;
  @ViewChild("alert", { static:true }) alert!:ElementRef<HTMLElement>;
  @ViewChild("alertHeader", { static:true }) alertHeader!:ElementRef<HTMLElement>;
  @ViewChild("alertTitle", { static:true }) alertTitle!:ElementRef<HTMLElement>;
  @ViewChild("alertBody", { static:true }) alertBody!:ElementRef<HTMLElement>;
  public titleAlert!: string;
  public message!: string;

  constructor(){}
  
  

  public handleShowAlertSuccess( message: string ) {
    this.contentAlert.nativeElement.classList.add("alert__active");
    this.alert.nativeElement.classList.add("alert__success");
    this.alertHeader.nativeElement.classList.add("alert__success__header");
    this.alertTitle.nativeElement.textContent = "exito";
    this.alertBody.nativeElement.textContent = message;

    setTimeout(() => {
      this.contentAlert.nativeElement.classList.remove("alert__active");
      this.alert.nativeElement.classList.remove("alert__success");
      this.alertHeader.nativeElement.classList.remove("alert__success__header");
      this.alertTitle.nativeElement.textContent = "";
      this.alertBody.nativeElement.textContent = "";
    }, 3000)
  }

  public handleShowAlertDanger( message: string ) {
    this.contentAlert.nativeElement.classList.add("alert__active");
    this.alert.nativeElement.classList.add("alert__danger");
    this.alertHeader.nativeElement.classList.add("alert__danger__header");
    this.alertTitle.nativeElement.textContent = "error";
    this.alertBody.nativeElement.textContent = message;

    setTimeout(() => {
      this.contentAlert.nativeElement.classList.remove("alert__active");
      this.alert.nativeElement.classList.remove("alert__danger");
      this.alertHeader.nativeElement.classList.remove("alert__danger__header");
      this.alertTitle.nativeElement.textContent = "";
      this.alertBody.nativeElement.textContent = "";
    }, 3000);
  }

  public handlePlayNotification(){

    const audio = new Audio("/assets/songs/sms-alert.mp3");
    audio.play().catch(error=> console.info( error ))
    setTimeout( () => {
      audio.pause();
      audio.currentTime = 0;
    }, 1000);

  }

}
