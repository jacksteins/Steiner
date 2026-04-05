import React from 'react';
import { useData } from '../../contexts/DataContext';
import { formatDateTime } from '../../lib/utils';

export default function AdminAuditLogs() {
  const { state } = useData();

  const logs = [...state.auditLogs].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-400">{logs.length} audit log{logs.length !== 1 ? 's' : ''}</p>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100">
              <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Timestamp</th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Actor</th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Action</th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Entity</th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {logs.map(log => {
              const actor = log.actor_user_id ? state.profiles.find(p => p.id === log.actor_user_id) : null;
              return (
                <tr key={log.id} className="hover:bg-gray-50">
                  <td className="px-5 py-3 text-gray-500 whitespace-nowrap text-xs">{formatDateTime(log.timestamp)}</td>
                  <td className="px-5 py-3 text-gray-700">{actor ? `${actor.first_name} ${actor.last_name}` : '—'}</td>
                  <td className="px-5 py-3">
                    <span className="text-xs font-mono bg-gray-100 text-gray-700 px-2 py-0.5 rounded">{log.action_type}</span>
                  </td>
                  <td className="px-5 py-3 text-gray-500 text-xs">{log.entity_type || '—'}</td>
                  <td className="px-5 py-3 text-gray-400 text-xs">
                    {log.details_json ? JSON.stringify(log.details_json) : '—'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
