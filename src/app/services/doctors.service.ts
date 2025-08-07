import {HttpClient, HttpHeaders} from '@angular/common/http';
import { Injectable } from '@angular/core';
import {Doctor, newDoctor} from '../models';
import {catchError, Observable, of} from 'rxjs';
import {IResponse} from '../interfaces';
import { Envs } from '../config';

@Injectable({
  providedIn: 'root'
})
export class DoctorsService {
  private readonly url: string = Envs.envs.URL_BACK;
  private headers!:HttpHeaders;

  constructor(
    private readonly http: HttpClient,
  ) {
    this.headers = new HttpHeaders();
  }

  public findDoctors( token: string):Observable<IResponse<Doctor[]>>{
    const headers = this.headers.set("Authorization", token);
    return this.http.get<IResponse<Doctor[]>>(`${this.url}/doctor`, { headers })
      .pipe( catchError(({ error }) => of(error)) );
  }

  public findDoctorByDocument( document: string, token: string ):Observable<IResponse<Doctor>>{
    const headers = this.headers.set("Authorization", token);
    return this.http.get<IResponse<Doctor>>(`${this.url}/doctor/document/${document}`, { headers })
      .pipe( catchError(({ error }) => of(error)) );
  }

  public findDoctorBySpeciality( specialityId: string|number, token:string ):Observable<IResponse<Doctor[]>>{
    const headers = this.headers.set("Authorization", token);
    return this.http.get<IResponse<Doctor[]>>(`${this.url}/doctor/speciality/${specialityId}`, { headers })
      .pipe( catchError(({ error }) => of(error)) );
  }

  public createDoctor( data:newDoctor, token: string ): Observable<IResponse<Doctor>>{
    const headers = this.headers.set("Authorization", token).set("Content-Type", "application/json");
    return this.http.post<IResponse<Doctor>>(`${this.url}/doctor`, JSON.stringify(data), { headers })
      .pipe( catchError(({ error }) => of(error)) );
  }

  public updateDoctor( data: Doctor, token: string ): Observable<IResponse<Doctor>>{
    const headers = this.headers.set("Authorization", token ).set("Content-Type", "application/json");
    return this.http.put<IResponse<Doctor>>(`${this.url}/doctor/${data.id}`, JSON.stringify(data), { headers })
      .pipe( catchError(({ error }) => of(error)) );
  }

  public deleteDoctor( id: number|string, token: string ): Observable<IResponse>{
    const headers = this.headers.set("Authorization", token );
    return this.http.delete<IResponse>(`${this.url}/doctor/${id}`, { headers });
  }



}
