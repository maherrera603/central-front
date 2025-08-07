import { Injectable } from '@angular/core';
import {AuthService} from './auth';
import {catchError, Observable, of} from 'rxjs';
import {IResponse} from '../interfaces';
import {HttpClient, HttpHeaders} from '@angular/common/http';
import {Eps} from '../models';
import {User} from '../models';
import { Envs } from '../config';


@Injectable({
  providedIn: 'root'
})
export class EpsService {
  private readonly url: string = Envs.envs.URL_BACK;
  private user:User;

  constructor(
    private readonly authService: AuthService,
    private readonly http: HttpClient,
  ) {
    this.user = this.authService.getUserLS!;
  }

  public findEps( token:string ):Observable<IResponse<Eps[]>>{
    const headers = new HttpHeaders().set("Authorization", token);
    return this.http.get<IResponse<Eps[]>>(`${this.url}/eps`, { headers })
      .pipe( catchError(({ error }) => of(error)) );
  }

  public findEpsById( id: string | number, token:string ):Observable<IResponse<Eps>>{
    const headers = new HttpHeaders().set("Authorization", token);
    return this.http.get<IResponse<Eps>>(`${this.url}/eps/${id}`, { headers })
      .pipe( catchError(({ error }) => of( error )) );
  }

  public createEps( eps: Eps, token:string ):Observable<IResponse<Eps>>{
    const headers = new HttpHeaders().set("Authorization", token).set("Content-Type", "application/json");
    return this.http.post<IResponse<Eps>>(`${this.url}/eps`, JSON.stringify(eps), { headers })
      .pipe( catchError(({ error }) => of(error)) );
  }

  public updateEps( eps: Eps, token: string ):Observable<IResponse<Eps>>{
    eps.userId = this.user!.id;
    const headers = new HttpHeaders().set("Authorization", token).set("Content-Type", "application/json");
    return this.http.put<IResponse<Eps>>(`${this.url}/eps/${eps.id}`, JSON.stringify(eps), { headers })
      .pipe( catchError( ({ error }) => of( error ) ) );
  }

  public deleteEps( id: string|number, token: string ): Observable<IResponse>{
    const headers = new HttpHeaders().set("Authorization", token);
    return this.http.delete<IResponse>(`${this.url}/eps/${id}`, { headers })
      .pipe( catchError(({ error }) => of(error)) );
  }

  public findEpsByStatus( status:string, token: string ): Observable<IResponse<Eps[]>>{

    const headers = new HttpHeaders().set("Authorization", token);
    return this.http.get<IResponse<Eps[]>>(`${this.url}/eps/status/${status}`, {headers})
      .pipe( catchError( ({ error }) => of( error ) ) );
  }
}
