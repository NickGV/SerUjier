'use client';
import React from 'react';
import { endSession } from '@/shared/lib/auth-client';

export default function LogoutButton() {
  const onLogout = async () => {
    await endSession();
    window.location.href = '/login';
  };
  return (
    <button onClick={onLogout} className="text-sm text-red-600 underline">
      Cerrar sesión
    </button>
  );
}
