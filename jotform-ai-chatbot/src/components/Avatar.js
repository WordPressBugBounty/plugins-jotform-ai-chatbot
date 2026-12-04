import React, {
  useCallback, useEffect, useLayoutEffect, useRef, useState
} from 'react';

import { removeImageBackground, saveInstallment, uploadImageFile } from '../api';
import { ALL_TEXTS, AVATAR_VIEW_MODE } from '../constants';
import { useAvatarFocus, useWizard } from '../hooks';
import { ACTION_CREATORS } from '../store';
import { generateTempId } from '../utils';
import CustomAvatar from './CustomAvatar';
import { ImageUploadWizard } from './ImageUploadWizard';
import Button from './UI/Button';

const Avatar = () => {
  const { state, dispatch } = useWizard();

  const {
    avatars,
    selectedAvatar,
    avatarsOffset,
    previewAgentId,
    areAvatarsLoading,
    allAvatarsFetched,
    user: { username },
    platformSettings: { PROVIDER_API_KEY }
  } = state;

  const { id: selectedAvatarId } = selectedAvatar;
  const selectableAvatars = avatars.filter(avatar => !avatar.customAvatar);
  const selectedAvatarIndex = Math.max(0, selectableAvatars.findIndex(avatar => avatar.id === selectedAvatarId));

  const { isShowMoreClicked, avatarButtonRefs, prevAvatarsCount } = useAvatarFocus(selectableAvatars.length);

  const [viewMode, setViewMode] = useState(AVATAR_VIEW_MODE.LIST);
  const pendingAvatarFocus = useRef(null);

  useLayoutEffect(() => {
    // Focus the radio after React has applied its selected state.
    if (pendingAvatarFocus.current === null || pendingAvatarFocus.current !== selectedAvatarId) return;
    pendingAvatarFocus.current = null;
    avatarButtonRefs.current[selectedAvatarIndex]?.focus();
  }, [avatarButtonRefs, selectedAvatarId, selectedAvatarIndex]);

  useEffect(() => {
    if (selectedAvatar.customAvatar) {
      setViewMode(AVATAR_VIEW_MODE.CUSTOM);
    }
  }, [selectedAvatar]);

  const fetchAvatars = useCallback(() => {
    if (areAvatarsLoading) return;

    const data = { limit: 17, nextPageOffset: avatarsOffset };
    dispatch(ACTION_CREATORS.loadAvatars(previewAgentId, data, PROVIDER_API_KEY));
  }, [previewAgentId, avatarsOffset, areAvatarsLoading, PROVIDER_API_KEY]);

  // initial fetch
  useEffect(() => {
    fetchAvatars();
  }, []);

  // show more button function
  const handleShowMoreClick = () => {
    isShowMoreClicked.current = true;
    prevAvatarsCount.current = selectableAvatars.length;
    fetchAvatars();
  };

  // select avatar
  const handleAvatarClick = nextAvatar => {
    if (nextAvatar.customAvatar || nextAvatar.id === selectedAvatarId) return;
    dispatch(ACTION_CREATORS.selectAvatar(nextAvatar));
  };

  const handleAvatarKeyDown = (event, index) => {
    const count = selectableAvatars.length;
    const targetIndex = {
      ArrowLeft: (index + count - 1) % count,
      ArrowUp: (index + count - 1) % count,
      ArrowRight: (index + 1) % count,
      ArrowDown: (index + 1) % count,
      Home: 0,
      End: count - 1
    }[event.key];

    if (!Number.isInteger(targetIndex)) return;
    event.preventDefault();
    const targetAvatar = selectableAvatars[targetIndex];
    if (targetAvatar.id === selectedAvatarId) {
      avatarButtonRefs.current[targetIndex]?.focus();
      return;
    }

    pendingAvatarFocus.current = targetAvatar.id;
    handleAvatarClick(targetAvatar);
  };

  const handleImageUploadWizardSuccess = (url) => {
    const customAvatar = {
      ...selectedAvatar, avatarLink: url, avatarIconLink: url, id: generateTempId(), customAvatar: true
    };
    dispatch(ACTION_CREATORS.selectAvatar(customAvatar));
  };

  const handleImageUploadWizardError = (error) => {
    console.log(error);
  };

  const handleUploadS3 = async (file) => {
    const message = await uploadImageFile(username, file, 'AVATAR', true, PROVIDER_API_KEY);
    return { message };
  };

  const handleRemoveImageBackground = (usrname, payload) => removeImageBackground(usrname, payload, PROVIDER_API_KEY);

  const handleChangeAvatar = () => {
    saveInstallment('changeAvatarButton');
    setViewMode(AVATAR_VIEW_MODE.LIST);
  };

  return (
    <>
      <div className='jfpContent-wrapper--ai-persona-title'>
        <div className='jfpContent-wrapper--avatar-top'>
          <div>
            <h3>{ALL_TEXTS.AGENT_AVATAR}</h3>
            <p>{ALL_TEXTS.SELECT_AN_AVATAR}</p>
          </div>
          {viewMode === AVATAR_VIEW_MODE.LIST && (
            <ImageUploadWizard
              username={username}
              onSuccess={handleImageUploadWizardSuccess}
              onError={handleImageUploadWizardError}
              handleUploadToServer={handleUploadS3}
              allowedTypes='image/jpeg,image/jpg,image/png,image/bmp,image/webp'
              useCrop
              useRemoveBg
              useImageEditor
              limitImageSize
              onRemoveImageBackground={handleRemoveImageBackground}
            />
          )}
        </div>
        {viewMode === AVATAR_VIEW_MODE.LIST && (
          <>
            <div
              className='jfpContent-wrapper--avatar-gallery'
              role='radiogroup'
              aria-label={ALL_TEXTS.AGENT_AVATAR}
            >
              {selectableAvatars
                .map((avatar, index) => (
                  <button
                    ref={el => { avatarButtonRefs.current[index] = el; }}
                    className='avatar-button'
                    type='button'
                    key={avatar.id}
                    onClick={() => handleAvatarClick(avatar)}
                    onKeyDown={event => handleAvatarKeyDown(event, index)}
                    role='radio'
                    aria-checked={selectedAvatarId === avatar.id}
                    aria-label={avatar.avatarName || ALL_TEXTS.AGENT_AVATAR}
                    tabIndex={index === selectedAvatarIndex ? 0 : -1}
                  >
                    <img src={avatar.avatarIconLink} alt='' />
                    {selectedAvatarId === avatar.id && (
                      <span className='avatar-button--selected' aria-hidden='true'>
                        <span>{ALL_TEXTS.CURRENT_AVATAR}</span>
                      </span>
                    )}
                  </button>
                ))}
            </div>
            <div className='jfpContent-wrapper--ai-persona-show-more'>
              {!allAvatarsFetched && (
                <Button
                  colorStyle='primary'
                  variant='ghost'
                  fullWidth
                  onClick={handleShowMoreClick}
                  disabled={areAvatarsLoading}
                >
                  {areAvatarsLoading ? ALL_TEXTS.LOADING : ALL_TEXTS.SHOW_MORE}
                </Button>
              )}
            </div>
          </>
        )}
        {viewMode === AVATAR_VIEW_MODE.CUSTOM && (
        <CustomAvatar
          onChangeAvatar={handleChangeAvatar}
          username={username}
          onSuccess={handleImageUploadWizardSuccess}
          onError={handleImageUploadWizardError}
          handleUploadToServer={handleUploadS3}
          allowedTypes='image/jpeg,image/jpg,image/png,image/bmp,image/webp'
          useCrop
          useRemoveBg
          useImageEditor
          limitImageSize
          onRemoveImageBackground={handleRemoveImageBackground}
        />
        )}
      </div>
    </>
  );
};

export default Avatar;
