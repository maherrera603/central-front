import { Injectable } from '@angular/core';
import { Envs } from '../config';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { catchError, Observable, of } from 'rxjs';
import { IResponse } from '../interfaces';
import { Notification } from '../models';

@Injectable({
  providedIn: 'root'
})
export class NotificationsService {
  private readonly url: string = Envs.envs.URL_BACK;;
  private headers:HttpHeaders;

  constructor( 
    private http: HttpClient,
  ){
    this.headers = new HttpHeaders();
  }

  public findNotificationsByRole( token: string): Observable<IResponse<Notification[]>>{
    const headers = this.headers.set("Authorization", token);
    return this.http.get<IResponse<Notification[]>>(`${this.url}/notifications/role`, { headers})
      .pipe( catchError( ({ error}) => of(error) ));
  }

  public findNotificationsByUser( token: string): Observable<IResponse<Notification[]>>{
    const headers = this.headers.set("Authorization", token);
    return this.http.get<IResponse[]>(`${this.url}/notifications/user`, { headers})
      .pipe( catchError( ({ error}) => of(error) ));
  }

  public deleteNotification( token: string, id: string|number ): Observable<IResponse>{
    const headers = this.headers.set("Authorization", token);
    return this.http.delete<IResponse>(`${this.url}/notifications/delete/${id}`, { headers})
      .pipe( catchError( ({ error}) => of(error) ));
  }

}
