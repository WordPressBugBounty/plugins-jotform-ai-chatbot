import { call, fork, join } from 'redux-saga/effects';

export const createAgentSaveQueue = () => {
  const pending = new Map();

  return function* enqueue(agentId, save) {
    const previous = pending.get(agentId);
    const entry = {};
    const isLatest = () => pending.get(agentId) === entry;
    pending.set(agentId, entry);
    entry.task = yield fork(function* saveInOrder() {
      if (previous) yield join(previous.task);
      try {
        yield call(save, isLatest);
      } finally {
        if (isLatest()) pending.delete(agentId);
      }
    });
  };
};
