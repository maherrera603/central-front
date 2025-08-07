import { Injectable } from '@angular/core';
import {catchError, Observable, of} from 'rxjs';
import {IResponse} from '../interfaces';
import {HttpClient, HttpHeaders} from '@angular/common/http';
import {UpdateUser, User, ValidateAccount} from '../models';
import {Envs} from '../config';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private readonly url: string = Envs.envs.URL_BACK;
  private headers!: HttpHeaders;


  constructor(
    private readonly http: HttpClient,
  ) {
    this.headers = new HttpHeaders();
  }


  public findUser( token: string): Observable<IResponse<User>>{
    const headers = this.headers.set("Authorization", token);
    return this.http.get<IResponse<User>>(`${this.url}/user/profile`, { headers })
      .pipe( catchError(({ error }) => of(error)) );
  }

  public updateUser( data: UpdateUser, token: string ): Observable<IResponse<User>>{
    const headers = this.headers.set("Authorization", token).set("Content-Type", "application/json");
    return this.http.put<IResponse<User>>(`${this.url}/user/profile`, JSON.stringify(data), { headers })
      .pipe( catchError(({ error }) => of( error )) );
  }

  public validateAccount( data: ValidateAccount ): Observable<IResponse>{
    const headers = this.headers.set("Content-Type", "application/json");
    return this.http.post<IResponse>( `${this.url}/user/validate-account`, JSON.stringify( data ), { headers } )
      .pipe( catchError( ({ error}) => of( error ) ));
  }

  public changePassword( data: any, token:string ): Observable<IResponse>{
    const headers = this.headers.set("Authorization", token).set("Content-Type", "application/json");
    return this.http.put<IResponse>( `${this.url}/user/change-password`, JSON.stringify( data ), { headers } )
      .pipe( catchError( ({ error}) => of( error ) ));
  }

  
}
