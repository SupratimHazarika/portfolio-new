'use client';
import { useEffect } from 'react';
import { award } from '@/lib/store';

export default function Award({ id, points, label }: { id: string; points: number; label: string }) {
  useEffect(() => { award(id, points, label); }, [id, points, label]);
  return null;
}
