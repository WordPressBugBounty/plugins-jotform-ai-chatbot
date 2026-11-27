import React, { useState } from 'react';
import { object, string } from 'prop-types';

import GmailIcon from '../../assets/svg/conversation-gmail.svg';
import InstagramIcon from '../../assets/svg/conversation-instagram.svg';
import AvatarPlaceholder from '../../assets/svg/user-no-avatar.svg';

const channelIcons = { gmail: GmailIcon, instagram: InstagramIcon };

const ConversationAvatar = ({
  src, alt, name, platform, style
}) => {
  const [failedSource, setFailedSource] = useState(null);
  const ChannelIcon = channelIcons[platform];
  const initial = Array.from(name?.trim() || '')[0]?.toLocaleUpperCase();

  const placeholder = initial
    ? <span className='jaic-conversation-avatar-initial' aria-hidden='true'>{initial}</span>
    : <AvatarPlaceholder aria-hidden='true' />;

  return (
    <span className='jaic-conversation-avatar'>
      {src && src !== failedSource && platform !== 'gmail' ? (
        <img src={src} alt={alt} style={style} onError={() => setFailedSource(src)} />
      ) : placeholder}
      {ChannelIcon && (
        <span className='jaic-conversation-avatar-channel' aria-hidden='true'><ChannelIcon /></span>
      )}
    </span>
  );
};

ConversationAvatar.propTypes = {
  src: string,
  alt: string,
  name: string,
  platform: string,
  style: object
};

export default ConversationAvatar;
