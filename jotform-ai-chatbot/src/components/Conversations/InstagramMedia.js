import React, { useState } from 'react';
import { string } from 'prop-types';

import { ALL_TEXTS } from '../../constants';

const getHttpUrl = (value, base) => {
  if (typeof value !== 'string' || !value.trim()) return undefined;

  try {
    const url = new URL(value, base);
    return ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password ? url : undefined;
  } catch {
    return undefined;
  }
};

export const getInstagramMediaUrl = (value, {
  providerUrl, apiKey, agentId, chatId, messageId
} = {}) => {
  if (typeof value !== 'string' || !value.startsWith('/')) return getHttpUrl(value)?.href;

  const pathIds = [agentId, chatId, messageId];
  if (!providerUrl || !pathIds.every(id => typeof id === 'string' && /^[\w-]+$/.test(id))) return undefined;

  const endpoint = ['/API/ai-agent-builder', ...pathIds, 'getPostContent'].join('/');
  if (value !== endpoint) return undefined;

  const url = getHttpUrl(endpoint, providerUrl);
  if (url && apiKey) url.searchParams.set('apiKey', apiKey);
  return url?.href;
};

const isVideo = url => /\.(?:mp4|m4v|mov|webm|ogv)(?:[?#]|$)/i.test(url || '');

const InstagramMedia = ({ src, permalink, label }) => {
  const [kind, setKind] = useState(() => (isVideo(src) ? 'video' : 'image'));
  const link = getHttpUrl(permalink);
  const instagramLink = ['instagram.com', 'www.instagram.com'].includes(link?.hostname) ? link.href : undefined;

  let media = <span>{ALL_TEXTS.CONVERSATION_MEDIA_UNAVAILABLE}</span>;
  if (src && kind === 'image') {
    media = <img src={src} alt={label} referrerPolicy='no-referrer' loading='lazy' onError={() => setKind('video')} />;
  } else if (src && kind === 'video') {
    media = (
      // eslint-disable-next-line jsx-a11y/media-has-caption
      <video src={src} controls preload='metadata' aria-label={label} onError={() => setKind('unavailable')} />
    );
  }

  return (
    <div className='jaic-instagram-media'>
      {media}
      {instagramLink && <a href={instagramLink} target='_blank' rel='noreferrer'>{ALL_TEXTS.VIEW_ON_INSTAGRAM}</a>}
    </div>
  );
};

InstagramMedia.propTypes = {
  src: string,
  permalink: string,
  label: string.isRequired
};

export default InstagramMedia;
