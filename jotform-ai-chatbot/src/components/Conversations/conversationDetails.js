import { ALL_TEXTS } from '../../constants';

export const getConversationDetails = conversation => {
  const answers = conversation?.answers;
  const props = answers?.chat_props?.answer ?? {};
  const filler = answers?.chat_filler?.answer ?? {};
  const { platform } = props;
  const name = filler.fullName || filler.name || ALL_TEXTS.ANONYMOUS;

  if (platform === 'gmail') {
    const sender = props.fromEmail || '';
    const senderName = props.fromEmailPersonalName || sender.replace(/<[^<>]+>/, '').trim();
    return {
      platform, name: senderName || name, subject: props.emailSubject || '', avatarURL: filler.avatarURL
    };
  }

  if (platform === 'instagram') {
    return {
      platform,
      name: props.instagramIntSenderUsername || props.instagramIntSenderName || name,
      avatarURL: filler.avatarURL || props.instagramIntSenderProfilePicURL
    };
  }

  return { name, avatarURL: filler.avatarURL };
};
