import { inject, Injectable, PLATFORM_ID } from '@angular/core';
import {SingIn, SingUp, User} from '../models';
import {catchError, Observable, of} from 'rxjs';
import {IResponse} from '../interfaces';
import {HttpClient, HttpHeaders} from '@angular/common/http';
import {CryptoAdapter, Envs} from '../config';
import {isPlatformBrowser} from '@angular/common';
import {Store} from '@ngrx/store';
import {loginUser, logoutUser} from '../actions';
import { WebsocketsService } from './websockets.service';


@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private url:string = Envs.envs.URL_BACK;
  private platformId = inject(PLATFORM_ID);
  
  constructor( 
    private readonly httpClient: HttpClient, 
    private store: Store,
    private readonly wsSockets: WebsocketsService
  ){}

  public singUp( singUp: SingUp ): Observable<IResponse>{
    const headers = new HttpHeaders().set("Content-Type", "application/json");
    return this.httpClient.post<IResponse>(`${this.url}/auth/register`, JSON.stringify(singUp), { headers })
      .pipe( catchError(({ error }) => of(error)) );
  }

  public singIn( singIn: SingIn ): Observable<IResponse<{ user: User, token: string }>>{
    const headers = new HttpHeaders().set("Content-Type", "application/json");
    return this.httpClient.post<IResponse<{ user: User, token: string }>>( `${this.url}/auth/sing-in`, JSON.stringify(singIn), { headers } )
      .pipe( catchError(({ error }) => of( error )) );
  }

  public saveUserLS( user: User ){
    if( isPlatformBrowser(this.platformId) ){
      this.wsSockets.logInWs(user);
      const key = CryptoAdapter.hashKey("user");
      const content = CryptoAdapter.hashContent(JSON.stringify(user));
      localStorage.setItem(key, content);
      this.store.dispatch(loginUser());
    }
  }

  public saveTokenLs( token: string ){
    if(isPlatformBrowser(this.platformId)){
      const key = CryptoAdapter.hashKey("token");
      const content = CryptoAdapter.hashContent(JSON.stringify(token));
      localStorage.setItem(key, content);
      this.store.dispatch(loginUser());
    }
  }

  public get getUserLS(): User | null{
    if(isPlatformBrowser(this.platformId)){
      const key = CryptoAdapter.hashKey("user");
      const data = localStorage.getItem(key);
      data && this.store.dispatch(loginUser());
      return data ? CryptoAdapter.decryptContent<User>(data) : null;
    }
    return null
  }

  public get getTokenLS(): string | null {
    if( isPlatformBrowser( this.platformId ) ){
      const key = CryptoAdapter.hashKey("token");
      const data =  localStorage.getItem(key);
      data && this.store.dispatch(loginUser());
      return data ? `Bearer ${CryptoAdapter.decryptContent<string>(data)}` : null;
    }
    return null
  }

  public resetLS(){
    if( isPlatformBrowser(this.platformId) ){
      localStorage.clear();
      this.store.dispatch(logoutUser());
    }
  }

  public activateAccount( token: string ): Observable<IResponse>{
    const headers = new HttpHeaders().set("Authorization", `Bearer ${ token }`);
    return this.httpClient.put<IResponse>(`${this.url}/auth/activate-account`, {}, { headers })
      .pipe( catchError(({ error }) => of( error )));
  }

  public get isAdmin():boolean{
    return this.getUserLS?.role === "ADMIN_ROLE";
  }

  public get isEmployee():boolean{
    return this.getUserLS?.role === "EMPLOYEE_ROLE";
  }

  public get isUser(): boolean {
    return this.getUserLS?.role === "USER_ROLE";
  }


  public saveTokenSS( token:string ){
    if(isPlatformBrowser(this.platformId)){
      const key = CryptoAdapter.hashKey("tokenVerifiedAccount");
      const content = CryptoAdapter.hashContent(JSON.stringify(token));
      sessionStorage.setItem(key, content);

    }
  }

  public saveCodeSS( code:number ){
    if(isPlatformBrowser(this.platformId)){
      const key = CryptoAdapter.hashKey("codeVerifiedAccount");
      const content = CryptoAdapter.hashContent(JSON.stringify(code));
      sessionStorage.setItem(key, content);
    }
  }

  public get getTokenSS(): string | null{
    if(isPlatformBrowser(this.platformId)){
      const key = CryptoAdapter.hashKey("tokenVerifiedAccount");
      const data = sessionStorage.getItem(key);
      return data ? `Bearer ${CryptoAdapter.decryptContent<string>(data)}` : null;
    }
    return null
  }

  public get getCodeSS(): number | null {
    if( isPlatformBrowser( this.platformId ) ){
      const key = CryptoAdapter.hashKey("codeVerifiedAccount");
      const data =  sessionStorage.getItem(key);
      return data ? CryptoAdapter.decryptContent<number>(data) : null;
    }
    return null
  }

}
