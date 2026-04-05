import { useData } from '../contexts/DataContext';

export function useSchoolYear() {
  const { state } = useData();
  const activeYear = state.schoolYears.find(y => y.is_active) || state.schoolYears[0];
  return { activeYear, allYears: state.schoolYears };
}
