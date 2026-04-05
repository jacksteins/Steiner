import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useData } from '../../contexts/DataContext';
import { useSchoolYear } from '../../hooks/useSchoolYear';
import { Badge } from '../../components/UI/Badge';
import { formatDate } from '../../lib/utils';

const categoryColor: Record<string, 'red' | 'orange' | 'yellow' | 'purple'> = {
  'Behaviour': 'red',
  'Attendance': 'orange',
  'Academic Integrity': 'purple',
  'Other': 'yellow',
};

export default function StudentInfractions() {
  const { currentUser } = useAuth();
  const { state } = useData();
  const { activeYear } = useSchoolYear();

  if (!currentUser) return null;

  const myInfractions = state.infractions
    .filter(i => i.student_id === currentUser.id && i.school_year_id === activeYear?.id)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const getCategoryVariant = (cat: string): 'red' | 'orange' | 'yellow' | 'purple' => {
    return categoryColor[cat] || 'yellow';
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{myInfractions.length} infraction{myInfractions.length !== 1 ? 's' : ''} on record</p>
      </div>

      {myInfractions.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <svg className="w-12 h-12 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p className="font-medium">No infractions on record</p>
          <p className="text-sm mt-1">Keep up the great work!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {myInfractions.map(inf => {
            const issuedBy = inf.issued_by_user_id
              ? state.profiles.find(p => p.id === inf.issued_by_user_id)
              : null;
            return (
              <div
                key={inf.id}
                className="bg-white rounded-xl border border-gray-200 shadow-sm p-5"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <Badge variant={getCategoryVariant(inf.category)} size="md">
                        {inf.category}
                      </Badge>
                      <span className="text-sm text-gray-400">{formatDate(inf.date)}</span>
                    </div>
                    {inf.note && (
                      <p className="text-gray-700 text-sm">{inf.note}</p>
                    )}
                    {issuedBy && (
                      <p className="text-xs text-gray-400 mt-2">
                        Issued by {issuedBy.first_name} {issuedBy.last_name}
                      </p>
                    )}
                  </div>
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                    inf.category === 'Behaviour' ? 'bg-red-100' :
                    inf.category === 'Attendance' ? 'bg-orange-100' :
                    inf.category === 'Academic Integrity' ? 'bg-purple-100' : 'bg-yellow-100'
                  }`}>
                    <svg className={`w-5 h-5 ${
                      inf.category === 'Behaviour' ? 'text-red-600' :
                      inf.category === 'Attendance' ? 'text-orange-600' :
                      inf.category === 'Academic Integrity' ? 'text-purple-600' : 'text-yellow-600'
                    }`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
