'use client';
import AdminShell from '@/components/admin/AdminShell';
import { EnergyPage } from '@/components/admin/Energy';

export default function Energy() {
  return <AdminShell title="⚡ אנרגיה" back="/admin">{kids => <EnergyPage kids={kids} />}</AdminShell>;
}
