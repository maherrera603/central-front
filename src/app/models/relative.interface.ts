export interface Relative {
  id: string|number;
  name: string;
  lastname: string;
  type_dcument: string;
  document: string;
  phone: string;
  userId: string;
}

export type NewRelative = Omit<Relative, "id"| "userId">;
