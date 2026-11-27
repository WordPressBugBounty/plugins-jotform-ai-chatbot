import { generatePromiseActionType } from '../actionTypes';

export const FETCH_USER = generatePromiseActionType('FETCH_USER');
export const LOGOUT_FROM_JOTFORM = generatePromiseActionType('LOGOUT_FROM_JOTFORM');
export const GET_PLATFORM_AGENT = generatePromiseActionType('GET_PLATFORM_AGENT');
export const USE_PLATFORM_AGENT = generatePromiseActionType('USE_PLATFORM_AGENT');
export const DELETE_PLATFORM_AGENT = generatePromiseActionType('DELETE_PLATFORM_AGENT');
export const DISCONNECT_PLATFORM_AGENT = 'DISCONNECT_PLATFORM_AGENT';
export const ADD_MATERIAL = generatePromiseActionType('ADD_MATERIAL');
export const GET_PLATFORM_SETTINGS = generatePromiseActionType('GET_PLATFORM_SETTINGS');
export const SET_LANGUAGE = 'SET_LANGUAGE';
