export interface Speciality{
  id: number | string;
  speciality: string;
  required_authorization: boolean;
  required_order: boolean;
  isActive: boolean;
}


export type newSpeciality = Omit<Speciality, "id">;
