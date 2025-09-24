import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Usuario } from '../../models/usuario';
import { UsuarioService } from '../../services/usuario-service';

@Component({
  selector: 'app-usuarios',
  imports: [CommonModule, FormsModule],
  templateUrl: './usuarios.html',
  styleUrl: './usuarios.css'
})
export class UsuariosComponent implements OnInit {

  usuarios: Usuario[] = [];
  usuario: Usuario = { nombre: '', email: '' };
  editando: Boolean = false;
  idEditando: number | null = null;

  constructor(private usuarioService: UsuarioService) { }
  ngOnInit(): void {
    this.getUsuarios();
  }

  // Cargar datos
  getUsuarios(): void {
    this.usuarioService.getUsuarios().subscribe(data => {
      this.usuarios = data;
    });
  }

  // Crear o actualizar datos
  guardarUsuario(): void {
    if (this.editando && this.idEditando !== null) {
      // Si es edición, se envía la solicitud PUT
      this.usuarioService.updateUsuario(this.idEditando, this.usuario).subscribe(() => {
        this.getUsuarios();
        this.resetFormulario();
      });
    } else {
      // Si no es edición, se envía la solicitud POST
      this.usuarioService.addUsuario(this.usuario).subscribe(() => {
        this.getUsuarios();
        this.resetFormulario();
      });
    }
  }

  // Deligenciamiento de los datos en el formulario
  editar(usuario: Usuario): void {
    this.usuario = { ...usuario };
    this.editando = true;
    this.idEditando = usuario.id!;
  }

  eliminar(id: number): void {
    this.usuarioService.deleteUsuario(id).subscribe(() => {
      this.getUsuarios();
    });
  }

  resetFormulario(): void {
    this.usuario = { nombre: '', email: '' };
    this.editando = false;
    this.idEditando = null;
  }
}
