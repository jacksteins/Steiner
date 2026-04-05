import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useSchoolYear } from '../../hooks/useSchoolYear';

interface HeaderProps {
  title: string;
}

export function Header({ title }: HeaderProps) {
  const { currentUser } = useAuth();
  const { activeYear } = useSchoolYear();

  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
      <h1 className="text-xl font-semibold text-gray-900">{title}</h1>
      <div className="flex items-center gap-4">
        {activeYear && (
          <span className="text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
            {activeYear.label}
          </span>
        )}
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-[#1a73e8] rounded-full flex items-center justify-center text-white text-sm font-medium">
            {currentUser?.first_name?.[0]}{currentUser?.last_name?.[0]}
          </div>
          <span className="text-sm text-gray-700 font-medium hidden sm:block">
            {currentUser?.first_name} {currentUser?.last_name}
          </span>
        </div>
      </div>
    </header>
  );
}
