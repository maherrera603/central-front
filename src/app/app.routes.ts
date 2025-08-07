import { Routes } from '@angular/router';
import {HomeComponent} from './pages/home/home.component';
import {ActiveAccountComponent} from './pages/active-account/active-account.component';
import { AuthGuard, adminGuard, userGuard, employeeGuard } from './guards';

import {ProfileComponent} from './pages/profile/profile.component';
import {EmployeesComponent} from './pages/employees/employees.component';
import {EpsComponent} from './pages/eps/eps.component';
import {SpecialityComponent} from './pages/speciality/speciality.component';
import {DoctorsComponent} from './pages/doctors/doctors.component';
import {AdminComponent} from './layouts/admin/admin.component';
import {EmployeeComponent} from './layouts/employee/employee.component';

import {QuotesComponent} from './pages/quotes/quotes.component';
import {UserComponent} from './layouts/user/user.component';
import {RelativesComponent} from './pages/relatives/relatives.component';
import {RequestsComponent} from './pages/requests/requests.component';
import { NotificationsComponent } from './pages/notifications/notifications.component';
import { ChangePassword } from './pages/change-password/change-password';


export const routes: Routes = [

  { path: "", component: HomeComponent, canActivate: [ AuthGuard ] },
  { path: "activar-cuenta/:token", component: ActiveAccountComponent },
  { path: "cambiar-contraseña", component: ChangePassword },
  {
    path: "admin",
    component: AdminComponent,
    canActivate: [ adminGuard ],
    children: [
      { path: "", component: ProfileComponent },
      { path: "empleados", component: EmployeesComponent },
      { path: "eps", component: EpsComponent },
      { path: "especialidades", component: SpecialityComponent },
      { path: "doctores", component: DoctorsComponent }
    ]
  },
  {
    path: "funcionario",
    component: EmployeeComponent,
    canActivate: [ employeeGuard ],
    children: [
      {path: "", component: ProfileComponent},
      { path: "eps", component: EpsComponent },
      { path: "especialidades", component: SpecialityComponent },
      { path: "citas", component: QuotesComponent },
      { path: "notificaciones", component: NotificationsComponent}
    ]
  },
  {
    path: "usuario",
    component: UserComponent,
    canActivate: [ userGuard ],
    children: [
      { path: "", component: ProfileComponent},
      { path: "familiares", component: RelativesComponent },
      { path: "solicitar-citas", component: RequestsComponent },
      { path: "citas", component: QuotesComponent },
      { path: "notificaciones", component: NotificationsComponent}
    ]
  }
]
