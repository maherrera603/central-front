import {Doctor} from "./doctor.interface";
import {Eps} from "./eps.interface";
import {Speciality} from "./speciality.interface";

export interface Quote{
  id: string| number;
  name: string;
  lastname: string;
  type_document: string;
  document: string;
  phone: string;
  epsId: string|number;
  eps?: Eps;
  specialityId: string|number;
  speciality?: Speciality;
  order_url?: string;
  authorization?:string;
  doctorId?: string;
  doctor?: Doctor;
  observations?: string;
  status: string;
  date?: string;
  userId: string;
  employeeId?: string;
  isDelete: boolean;
}
