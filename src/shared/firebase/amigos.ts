import type { Amigo } from '@/types/amigos';
import {
  cleanDataForFirebase,
  cleanUpdateForFirebase,
} from '../lib/firestore-data';
import { collectionOf } from './collection';

const amigos = collectionOf<Amigo>('amigos', { label: 'Amigo' });

export const fetchAmigos = () => amigos.list();

export const getAmigoById = (id: string) => amigos.get(id);

export const addAmigo = (amigo: Omit<Amigo, 'id'>) =>
  amigos.add(cleanDataForFirebase(amigo));

export const updateAmigo = (id: string, changes: Partial<Omit<Amigo, 'id'>>) =>
  amigos.update(id, cleanUpdateForFirebase(changes));

export const deleteAmigo = (id: string) => amigos.remove(id);
