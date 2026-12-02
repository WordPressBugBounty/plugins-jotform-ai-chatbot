import React, { useEffect, useMemo } from 'react';
import debounce from 'lodash/debounce';

import { saveInstallment } from '../../api';
import {
  ALL_TEXTS,
  FONTS, THEME_CUSTOMIZATION_KEYS,
  THEME_MAP, THEMES
} from '../../constants';
import { useWizard } from '../../hooks';
import { ACTION_CREATORS } from '../../store';
import {
  getThemeColor,
  isValidHex, isValidRgba,
  toCamelCase
} from '../../utils';
import Dropdown from '../UI/Dropdown';
import InputColor from '../UI/InputColor';

const StyleStep = () => {
  const { state, dispatch } = useWizard();

  const {
    step,
    themeName,
    previewAgentId,
    themeCustomizations,
    themePreview,
    platformSettings: { PROVIDER_API_KEY }
  } = state;

  useEffect(() => {
    saveInstallment(`${toCamelCase(step)}Step`);
  }, []);

  const colors = { ...themeCustomizations, ...themePreview };
  const activeTheme = themePreview.activeTheme ?? themeName;

  const { queueColor, cancelColors } = useMemo(() => {
    const pendingColors = new Map();
    const saveColors = debounce(() => {
      pendingColors.forEach((value, prop) => {
        dispatch(ACTION_CREATORS.saveThemeProperty(previewAgentId, { type: 'style', prop, value }, PROVIDER_API_KEY));
      });
      pendingColors.clear();
    }, 300);
    return {
      queueColor: (prop, value) => {
        pendingColors.set(prop, value);
        saveColors();
      },
      cancelColors: () => {
        pendingColors.clear();
        saveColors.cancel();
      }
    };
  }, [dispatch, previewAgentId, PROVIDER_API_KEY]);

  const handleChangeTheme = themeNm => {
    cancelColors();
    const theme = THEME_MAP[themeNm];
    const properties = Object.fromEntries(theme.properties.map(({ prop, value }) => [prop, value]));
    dispatch(ACTION_CREATORS.previewTheme(properties));
    dispatch(ACTION_CREATORS.saveTheme(previewAgentId, theme, PROVIDER_API_KEY, themeNm));
  };

  const validateColor = color => {
    if (isValidHex(color) || isValidRgba(color)) {
      return true;
    }
    return false;
  };

  const handleInputChange = prop => value => {
    const color = validateColor(value);
    if (color) {
      dispatch(ACTION_CREATORS.previewTheme({ [prop]: value }));
      queueColor(prop, value);
    }
  };

  return (
    <>
      <div className='jfpContent-wrapper--style'>
        <h2 className='sr-only'>{ALL_TEXTS.AGENT_STYLE}</h2>
        <div className='jfpContent-wrapper--style-color-select'>
          <h3 id='jaic-color-scheme-label'>{ALL_TEXTS.COLOR_SCHEME}</h3>
          <div className='jfpContent-wrapper--style-colors' role='radiogroup' aria-labelledby='jaic-color-scheme-label'>
            {THEMES.map(theme => (
              <label
                key={theme.id}
                style={{ background: getThemeColor(THEME_MAP[theme.name], 'pageBackgroundStart') }}
                className={activeTheme === theme.name ? 'theme-swatch isSelected' : 'theme-swatch'}
              >
                <input
                  type='radio'
                  name='jaic-color-scheme'
                  className='sr-only'
                  aria-label={theme.name}
                  checked={activeTheme === theme.name}
                  onChange={() => handleChangeTheme(theme.name)}
                />
                <span className='chatBg' aria-hidden='true' style={{ background: getThemeColor(THEME_MAP[theme.name], 'chatBackground') }}>
                  <span className='chatText' style={{ color: getThemeColor(THEME_MAP[theme.name], 'inputTextColor') }}>A</span>
                  <span className='agentBg' style={{ background: getThemeColor(THEME_MAP[theme.name], 'agentBackgroundStart') }} />
                </span>
              </label>
            ))}
          </div>
        </div>
        <hr className='jfpContent-wrapper--line' />
        <div className='jfpContent-wrapper--style-color-select'>
          <h3>{ALL_TEXTS.AGENT_BACKGROUND_STYLE}</h3>
          <div className='jfpContent-wrapper--style-color-select-col'>
            <h4>{ALL_TEXTS.START_COLOR}</h4>
            <InputColor
              label={ALL_TEXTS.START_COLOR}
              defaultValue={colors[THEME_CUSTOMIZATION_KEYS.AGENT_BG_START_COLOR]}
              onChange={handleInputChange(THEME_CUSTOMIZATION_KEYS.AGENT_BG_START_COLOR)}
            />
          </div>
          <div className='jfpContent-wrapper--style-color-select-col'>
            <h4>{ALL_TEXTS.END_COLOR}</h4>
            <InputColor
              label={ALL_TEXTS.END_COLOR}
              defaultValue={colors[THEME_CUSTOMIZATION_KEYS.AGENT_BG_END_COLOR]}
              onChange={handleInputChange(THEME_CUSTOMIZATION_KEYS.AGENT_BG_END_COLOR)}
            />
          </div>
        </div>
        <hr className='jfpContent-wrapper--line' />
        <div className='jfpContent-wrapper--style-color-select'>
          <h3>{ALL_TEXTS.CHAT_STYLE}</h3>
          <div className='jfpContent-wrapper--style-color-select-full'>
            <h4>{ALL_TEXTS.CHAT_BACKGROUND_COLOR}</h4>
            <InputColor
              label={ALL_TEXTS.CHAT_BACKGROUND_COLOR}
              defaultValue={colors[THEME_CUSTOMIZATION_KEYS.CHAT_BG_COLOR]}
              onChange={handleInputChange(THEME_CUSTOMIZATION_KEYS.CHAT_BG_COLOR)}
            />
          </div>
          <div className='jfpContent-wrapper--style-color-select-col'>
            <h4>{ALL_TEXTS.FONT_FAMILY}</h4>
            <Dropdown
              ariaLabel={ALL_TEXTS.FONT_FAMILY}
              value={colors.fontFamily}
              onChange={value => {
                const prop = THEME_CUSTOMIZATION_KEYS.FONT_FAMILY;
                dispatch(ACTION_CREATORS.previewTheme({ [prop]: value }));
                dispatch(ACTION_CREATORS.saveThemeProperty(previewAgentId, { type: 'style', prop, value }, PROVIDER_API_KEY));
              }}
            >
              {FONTS.map(font => (
                <option
                  key={font.value}
                  value={font.value}
                >
                  {font.label}
                </option>
              ))}
            </Dropdown>
          </div>
          <div className='jfpContent-wrapper--style-color-select-col'>
            <h4>{ALL_TEXTS.CHAT_THEME_COLOR}</h4>
            <InputColor
              label={ALL_TEXTS.CHAT_THEME_COLOR}
              defaultValue={colors[THEME_CUSTOMIZATION_KEYS.FONT_COLOR]}
              onChange={handleInputChange(THEME_CUSTOMIZATION_KEYS.FONT_COLOR)}
            />
          </div>
        </div>
        <hr className='jfpContent-wrapper--line' />
        <div className='jfpContent-wrapper--style-color-select'>
          <h3>{ALL_TEXTS.BUTTON_STYLE}</h3>
          <div className='jfpContent-wrapper--style-color-select-col'>
            <h4>{ALL_TEXTS.BUTTON_COLOR}</h4>
            <InputColor
              label={ALL_TEXTS.BUTTON_COLOR}
              defaultValue={colors[THEME_CUSTOMIZATION_KEYS.BUTTON_BG_COLOR]}
              onChange={handleInputChange(THEME_CUSTOMIZATION_KEYS.BUTTON_BG_COLOR)}
            />
          </div>
          <div className='jfpContent-wrapper--style-color-select-col'>
            <h4>{ALL_TEXTS.ICON_COLOR}</h4>
            <InputColor
              label={ALL_TEXTS.ICON_COLOR}
              defaultValue={colors[THEME_CUSTOMIZATION_KEYS.BUTTON_ICON_BG_COLOR]}
              onChange={handleInputChange(THEME_CUSTOMIZATION_KEYS.BUTTON_ICON_BG_COLOR)}
            />
          </div>
        </div>
      </div>
    </>
  );
};

export default StyleStep;
