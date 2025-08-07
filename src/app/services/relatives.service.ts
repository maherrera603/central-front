import { Injectable } from '@angular/core';
import {Envs} from '../config';
import {HttpClient, HttpHeaders} from '@angular/common/http';
import {catchError, Observable, of} from 'rxjs';
import {IResponse} from '../interfaces';
import {NewRelative, Relative} from '../models';


@Injectable({
  providedIn: 'root'
})
export class RelativesService {
  private readonly url:string = Envs.envs.URL_BACK;
  
  private headers: HttpHeaders;

  constructor(
    private readonly http: HttpClient
  ) {
    this.headers = new HttpHeaders();
  }


  public findRelativeByUser( userId: string|number, token: string ):Observable<IResponse<Relative[]>>{
    const headers = this.headers.set("Authorization", token);
    return this.http.get<IResponse<Relative[]>>(`${this.url}/family/user/${userId}`, { headers})
      .pipe( catchError( ({ error }) => of(error) ));
  }

  public createRelative( data: NewRelative, token: string ): Observable<IResponse<Relative>>{
    const headers = this.headers.set("Authorization", token).set("Content-Type", "application/json");
    return this.http.post<IResponse<Relative>>(`${this.url}/family`, JSON.stringify(data), { headers })
      .pipe( catchError(({ error }) => of( error )) );
  }

  public updateRelative( data: Relative, token: string ): Observable<IResponse<Relative>>{
    const headers = this.headers.set("Authorization", token).set("Content-type", "application/json");
    return this.http.put<IResponse<Relative>>(`${this.url}/family/${data.id}`, JSON.stringify(data), { headers } )
      .pipe( catchError( ({ error }) => of(error) ) );
  }

  public deleteRelative( relativeId: string|number, token: string ): Observable<IResponse>{
    const headers = this.headers.set("Authorization", token);
    return this.http.delete<IResponse>(`${this.url}/family/${relativeId}`, { headers })
      .pipe(catchError( ({ error }) => of(error) ));
  }
}
