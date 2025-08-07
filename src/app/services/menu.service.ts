import { Injectable } from '@angular/core';
import {Subject} from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class MenuService {
  private classToogleSource = new Subject<string>();
  public classToggle$ = this.classToogleSource.asObservable();

  constructor() { }

  public toggleClass( className: string ){
    this.classToogleSource.next(className);
  }
}
