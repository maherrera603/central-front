export interface Eps {
  id: string| number;
  eps: string;
  isActive: boolean;
  userId: string|number;
}

export type newEps = Pick<Eps, "eps"| "isActive">;
