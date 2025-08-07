import { ChangeDetectorRef, Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Alerts } from '../../components/alerts/alerts';
import { AuthService } from '../../services/auth';
import { NotificationsService } from '../../services/notifications.service';
import { Notification, User } from '../../models';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-notifications',
  imports: [ Alerts ],
  templateUrl: './notifications.component.html',
  styleUrl: './notifications.component.scss'
})
export class NotificationsComponent  implements OnInit, OnDestroy {
  @ViewChild(Alerts) alert!:Alerts;
  @ViewChild("popup") popup!: ElementRef<HTMLElement>;
  private token!:string;
  private user!: User;
  private destroy$ = new Subject<void>();
  private isEmployee!:boolean;
  private isUser!: boolean;
  protected notifications!: Notification[];
  protected notification!:Notification;

  constructor(
    private readonly authService:AuthService,
    private readonly notificationService: NotificationsService,
    private cdRef: ChangeDetectorRef
  ){
    this.notification = {} as Notification;
  }

  ngOnInit(): void {
    this.token = this.authService.getTokenLS!;
    this.user = this.authService.getUserLS!;
    this.isEmployee = this.authService.isEmployee;
    this.isUser = this.authService.isUser;
    this.findNotifications();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private findNotifications(){
    if( this.isEmployee) this.findNotificationsByrole();
    if( this.isUser) this.findNotificationsByUser();
  }

  private findNotificationsByrole(){
    this.notificationService.findNotificationsByRole(this.token)
      .pipe( takeUntil( this.destroy$ ))
      .subscribe(
        ({ data }) => {
          this.notifications = data!;
          this.cdRef.detectChanges();
        }
      );
  }

  private findNotificationsByUser(){
    this.notificationService.findNotificationsByUser(this.token)
      .pipe( takeUntil( this.destroy$ ))
      .subscribe(
        ({ data }) => {
          this.notifications = data!;
          this.cdRef.detectChanges();
        }
      );
  }

  protected handleOpenAndCloseOverlay(){
    if( this.popup.nativeElement.classList.contains("overlay__notifications__active")){
      return this.popup.nativeElement.classList.remove("overlay__notifications__active")
    }

    return this.popup.nativeElement.classList.add("overlay__notifications__active");
  }

  protected loadNotificationData( notification: Notification){
    this.notification = notification;
    this.handleOpenAndCloseOverlay();
  }

  protected handleDeleteNotification(){
    this.notificationService.deleteNotification( this.token, this.notification.id)
      .pipe( takeUntil( this.destroy$ ))
      .subscribe(
        ({ code, message}) => {
          if( code !== 200 ) return this.alert.handleShowAlertDanger(message);
          
          this.notifications = this.notifications.filter( notification =>  notification.id !== this.notification.id);
          this.handleOpenAndCloseOverlay();
          this.cdRef.detectChanges();
          return this.alert.handleShowAlertSuccess(message);
        }
      );
  }
}
