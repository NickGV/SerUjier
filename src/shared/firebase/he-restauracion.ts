import { cleanDataForFirebase } from '../lib/firestore-data';
import { type HeRestauracion } from '../types';
import { collectionOf } from './collection';

const heRestauracion = collectionOf<HeRestauracion>('heRestauracion');

export const fetchHeRestauracion = () => heRestauracion.list();

export const addHeRestauracion = (hermano: Omit<HeRestauracion, 'id'>) =>
  heRestauracion.add(cleanDataForFirebase(hermano));
