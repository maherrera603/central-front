import { Injectable } from '@angular/core';
import {Envs} from '../config';
import {HttpClient, HttpHeaders} from '@angular/common/http';
import {catchError, Observable, of} from 'rxjs';
import {IResponse} from '../interfaces';
import {Quote} from '../models';
import {AuthService} from './auth';

@Injectable({
  providedIn: 'root'
})
export class QuoteService {
  private readonly url: string = Envs.envs.URL_BACK;
  private headers!: HttpHeaders;


  constructor(
    private readonly http: HttpClient,
  ) {
    this.headers = new HttpHeaders();
  }

  public findQuotes(token: string):Observable<IResponse<Quote[]>>{
    const headers = this.headers.set("Authorization", token);
    return this.http.get<IResponse<Quote[]>>(`${this.url}/quote`, {headers})
      .pipe( catchError(({ error }) => of(error)) );
  }

  public findQuotesByUser( userId: string|number, token:string ): Observable<IResponse<Quote[]>>{
    const headers = this.headers.set("Authorization", token);
    return this.http.get<IResponse<Quote[]>>(`${ this.url }/quote/user/${userId}`, { headers })
      .pipe( catchError(({ error }) => of( error )) );
  }

  public findQuoteByDocument( document: string ,token: string):Observable<IResponse<Quote[]>>{
    const headers = this.headers.set("Authorization", token);
    return this.http.get<IResponse<Quote[]>>(`${ this.url }/quote/document/${document}`, { headers })
      .pipe( catchError(({ error }) => of( error )) );
  }

  public createQuote( data: Quote, token: string ): Observable<IResponse>{
    const headers = this.headers.set("Authorization", token).set("Content-Type", "application/json");
    return this.http.post<IResponse>(`${this.url}/quote`, JSON.stringify(data), { headers })
      .pipe( catchError(({ error }) => of(error)) );
  }

  public updateQuote( data: Quote, token: string ): Observable<IResponse>{
    const headers = this.headers.set("Authorization", token).set("Content-Type", "application/json");
    return this.http.put<IResponse>(`${this.url}/quote/${data.id}`, JSON.stringify(data), { headers })
      .pipe( catchError(({ error }) => of(error)) );
  }

  public deleteQuoteSoft( data: Quote, token: string ): Observable<IResponse>{
    const headers = this.headers.set("Authorization", token).set("Content-Type", "application/json");
    return this.http.put<IResponse>(`${this.url}/quote/soft/${data.id}`, JSON.stringify(data), { headers })
      .pipe( catchError(({ error }) => of(error)) );
  }

  public deleteQuote( data: Quote, token: string ): Observable<IResponse>{
    const headers = this.headers.set("Authorization", token);
    return this.http.delete<IResponse>(`${this.url}/quote/${data.id}`, { headers })
      .pipe( catchError(({ error }) => of(error)) );
  }

}
