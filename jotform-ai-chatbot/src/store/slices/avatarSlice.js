import {
  call, fork, put, select, take
} from 'redux-saga/effects';

import {
  getAllAgents, getAvatars, updateAgent, updateAgentProperty
} from '../../api';
import {
  getAvatarIdFromUrl, isValidJotformUrl, normalizeAvatarProps, prepareAvatarPayload, swapItem
} from '../../utils';
import { generatePromiseActionType } from '../actionTypes';
import { createAgentSaveQueue } from '../queueByAgent';
import { defineRequest, requestActions, watchRequests } from '../sagaRequest';
import { agentActionCreators } from './agentSlice';
import { GET_PLATFORM_AGENT, USE_PLATFORM_AGENT } from './commonActions';

// Internal action types (only used within this slice)
const GET_AVATARS = generatePromiseActionType('GET_AVATARS');
const GET_ALL_AGENTS = generatePromiseActionType('GET_ALL_AGENTS');
const SELECT_AVATAR = 'avatar/SELECT_AVATAR';
const RESET_AVATARS = 'RESET_AVATARS';

// Default avatar object
const defaultSelectedAvatar = {
  id: 0, avatarName: '', avatarIconLink: '', avatarLink: '', avatarType: '', propmt: '', customAvatar: false
};

// Initial state for avatar domain
export const avatarInitialState = {
  selectedAvatar: defaultSelectedAvatar,
  avatars: [],
  avatarsOffset: 1,
  areAvatarsLoading: false,
  allAvatarsFetched: false,
  allAgents: {
    loading: false,
    items: []
  }
};

// Avatar slice reducer
export const avatarReducer = (state = avatarInitialState, action = {}) => {
  switch (action.type) {
    case GET_AVATARS.REQUEST:
      return { ...state, areAvatarsLoading: true };

    case GET_AVATARS.SUCCESS:
      const fetchedAvatars = normalizeAvatarProps(action.payload.result?.avatars);
      const avatarsWithoutSelected = fetchedAvatars.filter(avatar => getAvatarIdFromUrl(avatar.avatarIconLink) !== getAvatarIdFromUrl(state.selectedAvatar.avatarIconLink));
      const validatedAvatars = avatarsWithoutSelected.filter(avtr => isValidJotformUrl(avtr.avatarIconLink) && avtr.avatarName !== 'Avatar test');

      return {
        ...state,
        areAvatarsLoading: false,
        avatars: [...state.avatars, ...validatedAvatars],
        avatarsOffset: action.payload.result?.nextPageOffset,
        allAvatarsFetched: action.payload.result?.avatars?.length === 0
      };

    case GET_AVATARS.ERROR:
      return {
        ...state,
        areAvatarsLoading: false
      };

    case SELECT_AVATAR: {
      const selectedAvatar = action.payload;
      const availableAvatars = state.avatars.filter(avatar => !avatar.customAvatar);
      const avatars = selectedAvatar.customAvatar
        ? [selectedAvatar, ...availableAvatars]
        : swapItem([...state.avatars], selectedAvatar.id).filter(avatar => !avatar.customAvatar);
      return { ...state, avatars, selectedAvatar };
    }

    case RESET_AVATARS:
      return {
        ...state,
        avatars: [],
        selectedAvatar: defaultSelectedAvatar,
        avatarsOffset: 1
      };

    case USE_PLATFORM_AGENT.SUCCESS:
    case GET_PLATFORM_AGENT.SUCCESS:
      const {
        result: {
          content = undefined,
          agentProperties = { avatarLink: '' },
          agentName
        }
      } = action.payload;

      if (content === false) {
        return state;
      }

      const currentAvatar = {
        avatarName: agentName,
        avatarType: agentProperties.gender,
        avatarLink: agentProperties.avatarLink,
        prompt: agentProperties.avatarPrompt,
        avatarIconLink: agentProperties.avatarIconLink,
        id: getAvatarIdFromUrl(agentProperties.avatarIconLink),
        customAvatar: agentProperties.avatarLink?.includes('avatar_images') ?? false
      };

      return {
        ...state,
        selectedAvatar: { ...currentAvatar },
        avatars: [
          { ...currentAvatar },
          ...state.avatars.filter(avt => avt.id !== state.selectedAvatar.id)
        ]
      };

    case GET_ALL_AGENTS.REQUEST:
      return {
        ...state,
        allAgents: {
          loading: true,
          items: []
        }
      };

    case GET_ALL_AGENTS.SUCCESS:
    case GET_ALL_AGENTS.ERROR:
      return {
        ...state,
        allAgents: {
          loading: false,
          items: action?.payload?.agents || []
        }
      };

    default:
      return state;
  }
};

// Avatar action creators
export const avatarActionCreators = {
  getAvatarsRequest: () => ({
    type: GET_AVATARS.REQUEST
  }),

  getAvatarsSuccess: result => ({
    type: GET_AVATARS.SUCCESS,
    payload: { result }
  }),

  getAvatarsError: result => ({
    type: GET_AVATARS.ERROR,
    payload: { result }
  }),

  selectAvatar: avatar => ({ type: SELECT_AVATAR, payload: avatar }),

  resetAvatars: () => ({
    type: RESET_AVATARS
  }),

  getAllAgentsRequest: () => ({
    type: GET_ALL_AGENTS.REQUEST
  }),

  getAllAgentsSuccess: agents => ({
    type: GET_ALL_AGENTS.SUCCESS,
    payload: { agents }
  }),

  getAllAgentsError: () => ({
    type: GET_ALL_AGENTS.ERROR
  })
};

function* persistAvatar(edit, isLatest) {
  const {
    agentId, apiKey, avatar, agentRole
  } = edit;
  yield put(agentActionCreators.updateAgentPropertyRequest());

  try {
    const results = yield call(() => {
      const updates = [updateAgentProperty(agentId, prepareAvatarPayload(avatar), apiKey)];
      if (!avatar.customAvatar) {
        updates.push(updateAgent(agentId, {
          name: avatar.avatarName, title: `${avatar.avatarName}: ${agentRole}`
        }, apiKey));
      }
      return Promise.allSettled(updates);
    });
    const failure = results.find(result => result.status === 'rejected');
    if (failure) throw failure.reason;
    const currentAgent = yield select(state => state.agent.previewAgentId);
    yield put(agentActionCreators.updateAgentPropertySuccess(results[0].value, {
      isAvatar: isLatest() && currentAgent === agentId,
      agentName: avatar.avatarName
    }));
  } catch (error) {
    yield put(agentActionCreators.updateAgentPropertyError(error));
  }
}

function* watchAvatarEdits() {
  const enqueue = createAgentSaveQueue();

  while (true) {
    const { payload: avatar } = yield take(SELECT_AVATAR);
    const { agent, platform } = yield select();
    const { previewAgentId: agentId, agentRole } = agent;
    const { PROVIDER_API_KEY: apiKey } = platform.platformSettings;
    if (agentId && apiKey) {
      const edit = {
        agentId, apiKey, avatar, agentRole
      };
      yield* enqueue(agentId, persistAvatar.bind(null, edit));
    }
  }
}

const avatarRequests = {
  loadAvatars: defineRequest('avatar/loadAvatars', (...args) => getAvatars(...args), [
    avatarActionCreators.getAvatarsRequest,
    avatarActionCreators.getAvatarsSuccess,
    avatarActionCreators.getAvatarsError
  ]),
  loadAllAgents: defineRequest('avatar/loadAllAgents', (...args) => getAllAgents(...args), [
    avatarActionCreators.getAllAgentsRequest,
    avatarActionCreators.getAllAgentsSuccess,
    avatarActionCreators.getAllAgentsError
  ])
};

export const avatarEffects = requestActions(avatarRequests);

export function* avatarSaga() {
  yield fork(watchAvatarEdits);
  yield* watchRequests(avatarRequests);
}
