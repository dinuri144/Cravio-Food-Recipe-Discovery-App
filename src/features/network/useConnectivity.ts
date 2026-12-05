import { useAppSelector } from '../../app/store/hooks';

export function useConnectivity() {
  return useAppSelector(state => state.connectivity);
}
