import {
  all, call, put, takeEvery
} from 'redux-saga/effects';

// UI flows that sequence a request can wait for the saga's result.
export const waitForRequest = (dispatch, action) => new Promise((resolve, reject) => {
  dispatch({ ...action, meta: { ...action.meta, resolve, reject } });
});

export const defineRequest = (type, operation, lifecycle, actionArgs = () => []) => {
  function* run(payload, meta) {
    const [request, success, error] = lifecycle || [];
    const args = actionArgs(...payload);
    if (request) yield put(request(...args));
    try {
      const result = yield call(operation, ...payload);
      if (success) yield put(success(result, ...args));
      meta?.resolve?.(result);
    } catch (failure) {
      if (error) {
        yield put(error(failure, ...args));
        meta?.resolve?.(null);
      } else if (meta?.reject) {
        meta.reject(failure);
      } else {
        throw failure;
      }
    }
  }

  return {
    action: (...args) => ({ type, payload: args }),
    run: (...args) => run(args),
    watch: () => takeEvery(type, ({ payload, meta }) => run(payload, meta))
  };
};

export const requestActions = requests => Object.fromEntries(
  Object.entries(requests).map(([name, request]) => [name, request.action])
);

export function* watchRequests(requests) {
  yield all(Object.values(requests).map(request => request.watch()));
}
