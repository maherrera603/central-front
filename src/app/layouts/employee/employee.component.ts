import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import {NavbarComponent} from '../../components/navbar/navbar.component';
import {RouterOutlet} from '@angular/router';
import { User } from '../../models';
import { Alerts } from '../../components/alerts/alerts';
import { WebsocketsService } from '../../services/websockets.service';
import { AuthService } from '../../services/auth';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-employee',
  imports: [
    NavbarComponent,
    RouterOutlet,
    Alerts
],
  templateUrl: './employee.component.html',
  styleUrl: './employee.component.scss'
})
export class EmployeeComponent implements OnInit, OnDestroy {
  @ViewChild(Alerts) alert!:Alerts;
  private user!: User;
  private destroy$ = new Subject<void>();


  constructor( 
    private readonly wsService: WebsocketsService,
    private readonly authService: AuthService
  ){}

  ngOnInit(): void {
    this.user = this.authService.getUserLS!;
    this.getNotificationEmployees();
    this.getNotificationEmployee();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private getNotificationEmployees(){
    this.wsService.listen('notifications-to-employees')
      .pipe( takeUntil( this.destroy$ ))
      .subscribe( response => {
        this.alert.handleShowAlertSuccess( response.message);
        this.alert.handlePlayNotification();
      });
  }

  private getNotificationEmployee(){
    this.wsService.listen('notification-to-employee')
      .pipe( takeUntil( this.destroy$ ))
      .subscribe( response => {
        if( response.id === this.user.id ) {
          this.alert.handlePlayNotification();
          return this.alert.handleShowAlertSuccess( response.message);
        }
      });
  }

}
