import { Routes } from '@angular/router';
import { Inicio } from './pages/inicio/inicio';
import { UsuariosComponent } from './pages/usuarios/usuarios';
import { PersonasComponent } from './pages/personas/personas';

export const routes: Routes = [
    { path: 'inicio', component: Inicio },
    { path: 'usuarios', component: UsuariosComponent },
    { path: 'personas', component: PersonasComponent }
];
