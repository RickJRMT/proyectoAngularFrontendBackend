import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ImagenService {

  private apiUrl = 'http://localhost:3000/api/imagenes';
  constructor(private http: HttpClient) { }

  // Obtener imagen de una persona
  getImagenPersona(idPersona: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/obtener/personas/id_persona/${idPersona}`);
  }

  // Insertar imagen de una persona
  insertarImagenPersona(idPersona: number, imagenBase64: string): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/insertar/personas/id_persona/${idPersona}`, { imagen: imagenBase64 });
  }

  // Subir/Actualizar imagen
  subirImagenPersona(idPersona: number, imagenBase64: string): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/subir/personas/id_persona/${idPersona}`, { imagen: imagenBase64 });
  }

  // Eliminar imagen
  delateImagenPersona(idPersona: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/eliminar/personas/id_persona/${idPersona}`);
  }
}