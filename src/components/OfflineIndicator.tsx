import React from 'react';
import { CloudOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-20 md:bottom-5 left-4 z-50 flex items-center gap-2 rounded-2xl bg-[#405C78] border border-[#8FB5DC] px-3.5 py-2 text-xs font-medium text-[#F8F7F2] shadow-stationery"
    >
      <CloudOff className="w-3.5 h-3.5 text-[#DCEBFA] shrink-0" />
      <span>Offline Mode — Cached diary is available</span>
    </div>
  );
}
