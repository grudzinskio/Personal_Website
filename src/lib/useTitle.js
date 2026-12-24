import { useEffect } from 'react';

const base = 'Oliver Grudzinski';

export function useTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | ${base}` : `${base} | Machine learning and software engineer`;
  }, [title]);
}
