import { useEffect } from 'react';

export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · ODD Drop Manager` : 'ODD Drop Manager';
  }, [title]);
}
