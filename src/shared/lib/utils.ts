import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import {
  collection,
  getDocs,
  orderBy,
  query,
  doc,
  getDoc,
  updateDoc,
  addDoc,
  deleteDoc,
} from 'firebase/firestore';
import { db } from './firebase';

// Helper function to clean data objects before sending to Firebase
// Removes undefined values and empty strings to avoid Firebase validation issues
function cleanDataForFirebase<T extends Record<string, unknown>>(
  data: T
): Partial<T> {
  const cleaned: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(data)) {
    if (value !== undefined && value !== null && value !== '') {
      cleaned[key] = value;
    }
  }

  return cleaned as Partial<T>;
}

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export async function fetchAmigos() {
  try {
    const querySnapshot = await getDocs(collection(db, 'amigos'));

    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Array<{
      id: string;
      nombre: string;
      telefono?: string;
      notas?: string;
      fechaRegistro: string;
      migratedFrom?: 'visitas' | 'simpatizantes' | null;
    }>;
  } catch (error) {
    console.error('Error fetching amigos:', error);
    throw error;
  }
}

export async function getAmigoById(id: string) {
  try {
    const amigoRef = doc(db, 'amigos', id);
    const amigoSnap = await getDoc(amigoRef);

    if (amigoSnap.exists()) {
      return {
        id: amigoSnap.id,
        ...amigoSnap.data(),
      } as {
        id: string;
        nombre: string;
        telefono?: string;
        notas?: string;
        fechaRegistro: string;
        migratedFrom?: 'visitas' | 'simpatizantes' | null;
      };
    } else {
      throw new Error('Amigo no encontrado');
    }
  } catch (error) {
    console.error('Error fetching amigo by id:', error);
    throw error;
  }
}

export async function updateAmigo(
  id: string,
  data: Partial<{
    nombre: string;
    telefono?: string;
    notas?: string;
  }>
) {
  try {
    // Clean the data to remove undefined/empty values before sending to Firebase
    const cleanedData = cleanDataForFirebase(data);

    // Only proceed if there's actually data to update
    if (Object.keys(cleanedData).length === 0) {
      return;
    }

    const amigoRef = doc(db, 'amigos', id);
    await updateDoc(amigoRef, cleanedData);
  } catch (error) {
    console.error('Error updating amigo:', error);
    throw error;
  }
}

export async function deleteAmigo(id: string) {
  try {
    const amigoRef = doc(db, 'amigos', id);
    await deleteDoc(amigoRef);
  } catch (error) {
    console.error('Error deleting amigo:', error);
    throw error;
  }
}

export async function fetchHistorial() {
  try {
    const q = query(collection(db, 'historial'), orderBy('fecha', 'desc'));
    const querySnapshot = await getDocs(q);

    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Array<{
      id: string;
      fecha: string;
      servicio: string;
      ujier: string | string[];
      hermanos: number;
      hermanas: number;
      ninos: number;
      adolescentes: number;
      simpatizantes: number;
      heRestauracion?: number;
      hermanosVisitas?: number;
      total: number;
      simpatizantesAsistieron?: Array<{ id: string; nombre: string }>;
      miembrosAsistieron?: {
        hermanos?: Array<{ id: string; nombre: string }>;
        hermanas?: Array<{ id: string; nombre: string }>;
        ninos?: Array<{ id: string; nombre: string }>;
        adolescentes?: Array<{ id: string; nombre: string }>;
        heRestauracion?: Array<{ id: string; nombre: string }>;
      };
      hermanosVisitasAsistieron?: Array<{
        id: string;
        nombre: string;
        iglesia?: string;
      }>;
    }>;
  } catch (error) {
    console.error('Error fetching historial:', error);
    throw error;
  }
}

export async function saveConteo(conteoData: {
  fecha: string;
  servicio: string;
  ujier: string[];
  hermanos: number;
  hermanas: number;
  ninos: number;
  adolescentes: number;
  simpatizantes: number;
  heRestauracion?: number;
  hermanosVisitas?: number;
  total: number;
  simpatizantesAsistieron?: Array<{ id: string; nombre: string }>;
  miembrosAsistieron?: {
    hermanos?: Array<{ id: string; nombre: string }>;
    hermanas?: Array<{ id: string; nombre: string }>;
    ninos?: Array<{ id: string; nombre: string }>;
    adolescentes?: Array<{ id: string; nombre: string }>;
    heRestauracion?: Array<{ id: string; nombre: string }>;
  };
  hermanosVisitasAsistieron?: Array<{
    id: string;
    nombre: string;
    iglesia?: string;
  }>;
}) {
  try {
    const docRef = await addDoc(collection(db, 'historial'), conteoData);
    return { id: docRef.id };
  } catch (error) {
    console.error('Error saving conteo:', error);
    throw error;
  }
}

export async function updateHistorialRecord(
  id: string,
  data: Partial<{
    fecha: string;
    servicio: string;
    ujier: string[];
    hermanos: number;
    hermanas: number;
    ninos: number;
    adolescentes: number;
    simpatizantes: number;
    heRestauracion?: number;
    hermanosVisitas?: number;
    total: number;
    simpatizantesAsistieron?: Array<{ id: string; nombre: string }>;
    miembrosAsistieron?: {
      hermanos?: Array<{ id: string; nombre: string }>;
      hermanas?: Array<{ id: string; nombre: string }>;
      ninos?: Array<{ id: string; nombre: string }>;
      adolescentes?: Array<{ id: string; nombre: string }>;
      heRestauracion?: Array<{ id: string; nombre: string }>;
    };
    hermanosVisitasAsistieron?: Array<{
      id: string;
      nombre: string;
      iglesia?: string;
    }>;
  }>
) {
  try {
    const historialRef = doc(db, 'historial', id);
    await updateDoc(historialRef, data);
  } catch (error) {
    console.error('Error updating historial record:', error);
    throw error;
  }
}

export async function deleteHistorialRecord(id: string) {
  try {
    const historialRef = doc(db, 'historial', id);
    await deleteDoc(historialRef);
  } catch (error) {
    console.error('Error deleting historial record:', error);
    throw error;
  }
}

export async function getHistorialRecordById(id: string) {
  try {
    const historialRef = doc(db, 'historial', id);
    const historialSnap = await getDoc(historialRef);

    if (historialSnap.exists()) {
      return {
        id: historialSnap.id,
        ...historialSnap.data(),
      } as {
        id: string;
        fecha: string;
        servicio: string;
        ujier: string | string[];
        hermanos: number;
        hermanas: number;
        ninos: number;
        adolescentes: number;
        simpatizantes: number;
        heRestauracion?: number;
        hermanosVisitas?: number;
        total: number;
        simpatizantesAsistieron?: Array<{ id: string; nombre: string }>;
        miembrosAsistieron?: {
          hermanos?: Array<{ id: string; nombre: string }>;
          hermanas?: Array<{ id: string; nombre: string }>;
          ninos?: Array<{ id: string; nombre: string }>;
          adolescentes?: Array<{ id: string; nombre: string }>;
          heRestauracion?: Array<{ id: string; nombre: string }>;
        };
        hermanosVisitasAsistieron?: Array<{
          id: string;
          nombre: string;
          iglesia?: string;
        }>;
      };
    } else {
      throw new Error('Registro de historial no encontrado');
    }
  } catch (error) {
    console.error('Error fetching historial record by id:', error);
    throw error;
  }
}
