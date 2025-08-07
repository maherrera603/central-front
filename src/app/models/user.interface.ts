export interface User {
  id: string | number;
  name: string;
  lastname: string;
  type_document: string;
  document: string;
  phone: string;
  email: string;
  password: string;
  role: string;
  is_active: boolean;
}

export type SingIn = Pick<User, 'email' | 'password'>;

export type SingUp = Omit<User, 'id' | 'role' | 'is_active'>;

export type UpdateUser = Pick<User, 'name' | "lastname" |"phone">;

export type ValidateAccount = Pick<User, 'email'>;

