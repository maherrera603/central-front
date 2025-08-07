import {HttpClient, HttpHeaders} from '@angular/common/http';
import { Injectable } from '@angular/core';
import {catchError, Observable, of} from 'rxjs';
import {IResponse} from '../interfaces';
import {User} from '../models';
import { Envs } from '../config';

@Injectable({
  providedIn: 'root'
})
export class EmployeeService {
  private readonly url: string = Envs.envs.URL_BACK;
  
  constructor(
    private readonly httpClient: HttpClient,
  ) {}

  public findEmployees( token: string ):Observable<IResponse<User[]>>{
    const headers = new HttpHeaders().set("Authorization", token );
    return this.httpClient.get<IResponse<User[]>>(`${this.url}/employee`, { headers })
      .pipe( catchError( ({ error }) => of( error ) ) );
  }

  public findEmployeeById( id: string|number, token: string ): Observable<IResponse<User>>{
    const headers = new HttpHeaders().set("Authorization", token );
    return this.httpClient.get<IResponse<User>>(`${ this.url }/employee/${ id }`, { headers })
      .pipe( catchError( ({ error })  => of( error ) ));
  }


  public createEmployee( employee: User, token: string ): Observable<IResponse<User>>{
    const headers = new HttpHeaders().set("Authorization", token).set("Content-type", "application/json");
    return this.httpClient.post<IResponse<User>>(`${this.url}/employee`, JSON.stringify(employee), { headers })
      .pipe( catchError(({ error }) => of( error )) );
  }

  public deleteEmployee( id: string| number, token: string ): Observable<IResponse<User>>{
    const headers = new HttpHeaders().set( "Authorization", token );
    return this.httpClient.delete<IResponse<User>>(`${this.url}/employee/${id}`, { headers })
      .pipe( catchError(({ error }) => of(error)) );
  }
}
