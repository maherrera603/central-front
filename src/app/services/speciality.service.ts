import { Injectable } from '@angular/core';
import {catchError, Observable, of} from 'rxjs';
import {IResponse} from '../interfaces';
import {newSpeciality, Speciality} from '../models';
import {HttpClient, HttpHeaders} from '@angular/common/http';
import { Envs } from '../config';

@Injectable({
  providedIn: 'root'
})
export class SpecialityService {
  private readonly url: string = Envs.envs.URL_BACK;

  constructor(
    private readonly http: HttpClient
  ) {}

  public findSpecialities( token: string ): Observable<IResponse<Speciality[]>>{
    const headers = new HttpHeaders().set("Authorization", token);
    return this.http.get<IResponse<Speciality[]>>(`${this.url}/speciality`, { headers })
      .pipe( catchError(({ error }) => of(error)) );
  }


  public findSpecialityById( id: string |number, token:string ):Observable<IResponse<Speciality>>{
    const headers = new HttpHeaders().set("Authorization", token);
    return this.http.get<IResponse<Speciality>>(`${this.url}/speciality/${id}`, { headers })
      .pipe( catchError(({ error }) => of(error)) );
  }

  public findSpecialitiesByStatus( status: string, token:string ){
    const headers = new HttpHeaders().set("Authorization", token);
    return this.http.get<IResponse<Speciality>>(`${this.url}/speciality/status/${status}`, { headers })
      .pipe( catchError(({ error }) => of( error )) );
  }

  public createSpeciality( data: newSpeciality, token: string ): Observable<IResponse<Speciality>>{
    const headers = new HttpHeaders().set("Authorization", token).set("Content-Type", "application/json");
    return this.http.post<IResponse<Speciality>>(`${this.url}/speciality`, JSON.stringify(data), { headers })
      .pipe( catchError(({ error }) => of( error )) );
  }

  public updateSpeciality( speciality:Speciality, token: string ): Observable<IResponse<Speciality>>{
    const headers = new HttpHeaders().set("Authorization", token).set("Content-Type", "application/json");
    return this.http.put<IResponse<Speciality>>(`${this.url}/speciality/${speciality.id}`, JSON.stringify(speciality), { headers })
      .pipe( catchError(({ error }) => of( error )) );
  }

  public deleteSpeciality( id: string | number, token: string ): Observable<IResponse>{
    const headers = new HttpHeaders().set("Authorization", token);
    return this.http.delete<IResponse>(`${this.url}/speciality/${id}`, {headers})
      .pipe( catchError(({ error }) => of( error )) );
  }

}
