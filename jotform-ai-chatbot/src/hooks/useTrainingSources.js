import { useEffect, useState } from 'react';

import { interactWithPlatform } from '../api';

export const useTrainingSources = providedSources => {
  const [sources, setSources] = useState(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (providedSources) return undefined;
    let active = true;

    const loadSources = async () => {
      try {
        const response = await interactWithPlatform({ action: 'getTrainingSources' });
        if (!Array.isArray(response?.data?.sources)) throw new Error('Invalid training sources response');
        if (active) setSources(response.data.sources);
      } catch {
        if (active) setLoadFailed(true);
      }
    };

    loadSources();
    return () => { active = false; };
  }, [providedSources, attempt]);

  const retry = () => {
    setLoadFailed(false);
    setAttempt(current => current + 1);
  };

  return { sources: providedSources ?? sources, loadFailed, retry };
};
