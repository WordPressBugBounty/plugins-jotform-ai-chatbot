import {
  call, cancel, delay, fork, put, select, take
} from 'redux-saga/effects';

import { updateAgentProperty } from '../../api';
import {
  AUTO_OPEN_CHAT_VALUES, CUSTOMIZATION_KEYS, GREETING_MESSAGE, GREETING_TEXT_REQ_DEBOUNCE_TIMEOUT,
  POSITION, VERBAL_TOGGLE, VISIBILITY_LAYOUT
} from '../../constants';
import { getGreetingMessege } from '../../utils';
import { createAgentSaveQueue } from '../queueByAgent';
import { agentActionCreators } from './agentSlice';
import { GET_PLATFORM_AGENT, SET_LANGUAGE, USE_PLATFORM_AGENT } from './commonActions';

const UPDATE_POPOVER = 'customization/UPDATE_POPOVER';

export const customizationInitialState = {
  customizations: {
    [CUSTOMIZATION_KEYS.GREETING]: VERBAL_TOGGLE.YES,
    [CUSTOMIZATION_KEYS.GREETING_MESSAGE]: GREETING_MESSAGE.en,
    [CUSTOMIZATION_KEYS.PULSE]: VERBAL_TOGGLE.YES,
    [CUSTOMIZATION_KEYS.POSITION]: POSITION.RIGHT,
    [CUSTOMIZATION_KEYS.AUTO_OPEN_CHAT]: AUTO_OPEN_CHAT_VALUES.NEVER,
    [CUSTOMIZATION_KEYS.LAYOUT]: VISIBILITY_LAYOUT.MINIMAL
  }
};

export const customizationActionCreators = {
  updatePopover: patch => ({ type: UPDATE_POPOVER, payload: patch })
};

export const customizationReducer = (state = customizationInitialState, action = {}) => {
  switch (action.type) {
    case UPDATE_POPOVER:
      return { ...state, customizations: { ...state.customizations, ...action.payload } };

    case SET_LANGUAGE:
      return {
        ...state,
        customizations: {
          ...state.customizations,
          ...getGreetingMessege(action.payload.language, state.customizations.greetingMessage)
        }
      };

    case USE_PLATFORM_AGENT.SUCCESS:
    case GET_PLATFORM_AGENT.SUCCESS: {
      const { content, agentProperties = {} } = action.payload.result;
      if (content === false) return state;
      return {
        ...state,
        customizations: {
          ...state.customizations,
          ...agentProperties.popover,
          ...getGreetingMessege(agentProperties.language, agentProperties.popover?.greetingMessage)
        }
      };
    }

    default:
      return state;
  }
};

function* savePopover(agentId, apiKey, customizations) {
  yield put(agentActionCreators.updateAgentPropertyRequest());
  try {
    const result = yield call(updateAgentProperty, agentId, {
      prop: 'popover', type: 'embed', value: JSON.stringify(customizations)
    }, apiKey);
    yield put(agentActionCreators.updateAgentPropertySuccess(result));
  } catch (error) {
    yield put(agentActionCreators.updateAgentPropertyError(error));
  }
}

export function* customizationSaga() {
  const enqueue = createAgentSaveQueue();
  const timers = new Map();

  while (true) {
    const { payload: patch } = yield take(UPDATE_POPOVER);
    const { agent, platform, customization } = yield select();
    const { previewAgentId: agentId } = agent;
    const { PROVIDER_API_KEY: apiKey } = platform.platformSettings;

    if (agentId && apiKey) {
      const previousTimer = timers.get(agentId);
      if (previousTimer) yield cancel(previousTimer);

      const { customizations } = customization;
      const save = savePopover.bind(null, agentId, apiKey, customizations);
      const keys = Object.keys(patch);
      if (keys.length === 1 && keys[0] === CUSTOMIZATION_KEYS.GREETING_MESSAGE) {
        const timer = yield fork(function* saveGreeting() {
          yield delay(GREETING_TEXT_REQ_DEBOUNCE_TIMEOUT);
          timers.delete(agentId);
          yield* enqueue(agentId, save);
        });
        timers.set(agentId, timer);
      } else {
        timers.delete(agentId);
        yield* enqueue(agentId, save);
      }
    }
  }
}
