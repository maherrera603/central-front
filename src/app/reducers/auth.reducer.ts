import {createReducer, on} from "@ngrx/store";
import {loginUser, logoutUser} from "../actions";

export interface AuthState {
  isLoggedIn: boolean;
}

export const initialAuthState: AuthState = {
  isLoggedIn: false,
}

export const authReducer =  createReducer(
  initialAuthState,
  on(loginUser, ( state: any ) => ({ ...state, isLoggedIn: true })),
  on(logoutUser, ( state: any )  => ({ ...state, isLoggedIn: false }))
);
