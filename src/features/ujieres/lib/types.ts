export type Rol = 'admin' | 'directiva' | 'ujier';

export interface Ujier {
  id: string;
  nombre: string;
  password?: string;
  rol: Rol;
  activo: boolean;
  fechaCreacion: string;
}

export interface NewUsuario {
  nombre: string;
  password: string;
  rol: Rol;
}

export interface EditedUsuario extends NewUsuario {
  activo: boolean;
}
