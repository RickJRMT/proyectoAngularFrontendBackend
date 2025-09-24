export class Persona {
    id?: number;
    id_persona?: number = 0;
    nombre: string = '';
    apellido: string = '';
    tipo_identificacion: string = '';
    nuip: string = '';
    email: string = '';
    clave: string = '';
    salario: number = 0;
    activo: boolean = true;
    imagen?: ArrayBuffer;
}
