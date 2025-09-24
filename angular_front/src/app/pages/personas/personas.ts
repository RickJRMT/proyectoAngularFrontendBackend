import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Persona } from '../../models/persona';
import { PersonaService } from '../../services/persona-service';
import { ImagenService } from '../../services/imagen-service';
import { HttpErrorResponse } from '@angular/common/http';

interface PersonaConImagen extends Persona {
  imagenUrl?: string;
}

@Component({
  selector: 'app-personas',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './personas.html',
  styleUrl: './personas.css'
})
export class PersonasComponent implements OnInit {
  personas: PersonaConImagen[] = [];
  errorMensaje: string = '';
  maxSalario: number = 999999999.99;

  persona: Persona = {
    nombre: '',
    apellido: '',
    tipo_identificacion: '',
    nuip: '',
    email: '',
    clave: '',
    salario: 0,
    activo: false
  }

  editando: boolean = false;
  idEditando: number | null = null;
  imagenSeleccionada: File | null = null;
  imagenPreview: string | null = null;

  constructor(private personaService: PersonaService, private imagenService: ImagenService) { }

  ngOnInit(): void {
    this.getPersonas();
  }

  getPersonas(): void {
    this.personaService.getPersonas().subscribe({
      next: (data) => {
        // Cargar las imagenes para cada persona
        this.personas = data;
        this.personas.forEach(persona => {
          if (persona.id_persona) {
            this.imagenService.getImagenPersona(persona.id_persona).subscribe({
              next: (imagenData) => {
                if (imagenData.imagen) {
                  persona.imagenUrl = `data:image/jpeg;base64,${imagenData.imagen}`;
                }
              },
              error: (error) => console.error('Error al cargar imagen: ', error)
            });
          }
        });
      },
      error: (error) => this.manejarError(error)
    });
  }

  // Guardar o actualizar persona
  guardarPersona(): void {
    this.errorMensaje = '';

    // Crear un objeto con solo los campos necesarios para la base de datos
    const personaParaEnviar = {
      nombre: this.persona.nombre,
      apellido: this.persona.apellido,
      tipo_identificacion: this.persona.tipo_identificacion,
      nuip: this.persona.nuip,
      email: this.persona.email,
      clave: this.persona.clave,
      salario: this.persona.salario,
      activo: this.persona.activo
    };

    if (this.editando && this.idEditando !== null) {
      // Actualizar
      this.personaService.updatePersona(this.idEditando, personaParaEnviar).subscribe({
        next: () => {
          // Manejar la imagen después de actualizar los datos
          if (this.imagenSeleccionada) {
            this.convertirImagenABase64(this.imagenSeleccionada).then(imagenBase64 => {
              this.imagenService.subirImagenPersona(this.idEditando!, imagenBase64).subscribe({
                next: () => {
                  console.log('Imagen actualizada correctamente');
                  this.getPersonas();
                  this.resetFormulario();
                },
                error: (error) => {
                  console.error('Error al actualizar imagen: ', error);
                  this.manejarError(error);
                }
              });
            });
          } else {
            this.getPersonas();
            this.resetFormulario();
          }
        },
        error: (error) => this.manejarError(error)
      });
    } else {
      // Crear nueva
      this.personaService.addPersona(personaParaEnviar).subscribe({
        next: (respuesta) => {
          console.log('Respuesta del servidor: ', respuesta);
          // El backend devuelve el ID como 'id', no como 'id_persona'
          const idPersona = respuesta.id || respuesta.id_persona;

          if (!idPersona) {
            console.error('No se recibió ID de la persona creada');
            this.errorMensaje = 'Error al crear la persona: No se recibió el ID';
            return;
          }

          // Manejar la imagen depués de crear la persona
          if (this.imagenSeleccionada) {
            console.log('Subiendo imagen para nueva persona con ID: ', idPersona);
            this.convertirImagenABase64(this.imagenSeleccionada).then(imagenBase64 => {
              this.imagenService.insertarImagenPersona(idPersona, imagenBase64).subscribe({
                next: () => {
                  console.log('Imagen insertada correctamente');
                  this.getPersonas();
                  this.resetFormulario();
                },
                error: (error) => {
                  console.error('Error al insertar imagen: ', error);
                  this.manejarError(error);
                }
              });
            });
          } else {
            this.getPersonas();
            this.resetFormulario();
          }
        },
        error: (error) => this.manejarError(error)
      });
    }
  }

  // Editar persona
  editar(persona: Persona): void {
    this.persona = { ...persona };
    this.editando = true;
    this.idEditando = persona.id_persona!;

    // Cargar la imagen
    if (persona.id_persona) {
      this.imagenService.getImagenPersona(persona.id_persona).subscribe({
        next: (data) => {
          if (data.imagen) {
            this.imagenPreview = `data:image/jpeg;base64,${data.imagen}`;
          } else {
            this.imagenPreview = null;
          }
        },
        error: (error) => {
          console.error('Error al cargar imagen: ', error);
          this.imagenPreview = null;
        }
      });
    }
  }

  // Eliminar persona
  eliminar(id: number): void {
    if (confirm('¿Está seguro de eliminar esta persona?')) {
      // Primero eliminar imagen
      this.imagenService.delateImagenPersona(id).subscribe({
        next: () => {
          // Luego eliminar persona
          this.personaService.delatePersona(id).subscribe({
            next: () => {
              this.getPersonas();
            },
            error: (error) => this.manejarError(error)
          });
        },
        error: (error) => this.manejarError(error)
      });
    }
  }

  // Resetear formulario
  resetFormulario(): void {
    this.persona = {
      nombre: '',
      apellido: '',
      tipo_identificacion: '',
      nuip: '',
      email: '',
      clave: '',
      salario: 0,
      activo: false,
    };
    this.editando = false;
    this.idEditando = null;
    this.imagenSeleccionada = null;
    this.imagenPreview = null;
  }

  // Manejar imagen seleccionada
  onImagenSeleccionada(event: any): void {
    const file = event.target.files[0];
    if (file) {
      this.imagenSeleccionada = file;
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.imagenPreview = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  }

  // Convertir imagen a base64
  private convertirImagenABase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const base64 = (reader.result as string).split(',')[1];
        resolve(base64);
      };
      reader.onerror = error => reject(error);
    });
  }

  private manejarError(error: HttpErrorResponse): void {
    if (error.error && typeof error.error === 'string' && error.error.includes('salario')) {
      this.errorMensaje = 'El salario ingresado está fuera del rango permitido. El máximo permito es ' +
        this.maxSalario.toLocaleString('es-CO', { style: 'currency', currency: 'COP' });
    } else {
      this.errorMensaje = 'Ha ocurrido un error al procesar la solicitud. Por favor, intente nuevamente';
    }
    console.error('Error: ', error);
  }
}
