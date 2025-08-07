import { Injectable } from '@angular/core';
import { Socket} from "ngx-socket-io";
import { User } from '../models';


@Injectable({
  providedIn: 'root'
})
export class WebsocketsService {
  constructor( private ws: Socket){
    this.checkStatus();
  }

  private checkStatus(){
    this.ws.on("connect", () => {});

    this.ws.on('disconnect', () => {})
  }

  public emit( event:string, payload?: any, callback?: Function ) {
    this.ws.emit( event, payload, callback);
  }

  public listen( event: string ){
    return this.ws.fromEvent( event );
  }

  public logInWs( user:User) {
    this.emit( "user-configuration", user );
  }

  public logOut( user:User) {
    this.emit( 'logout-user', user);
  }


}
