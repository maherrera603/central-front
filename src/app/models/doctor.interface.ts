export interface Doctor {
  id: string  | number;
  name: string;
  lastname: string;
  type_document: string;
  document: string;
  speciality: number|string;
  specialityId: string|number;
  userId: string | number;
}

export type newDoctor = Omit< Doctor, "id" | "userId">;
