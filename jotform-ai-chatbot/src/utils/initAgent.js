import { PLATFORMS, VISIBILITY_LAYOUT } from '../constants';
import { platformSettings } from './platformSingleton';
import { getPreviewDesign } from './previewEmbed';
import { getEmbedSource } from './utils';

let embedScriptPromise;

const loadAgentEmbedScript = () => {
  if (!embedScriptPromise) {
    embedScriptPromise = new Promise(resolve => {
      const script = document.createElement('script');
      script.src = getEmbedSource();
      script.async = true;
      script.onload = () => resolve(true);
      script.onerror = () => {
        embedScriptPromise = null;
        script.remove();
        resolve(false);
      };
      document.body.appendChild(script);
    });
  }
  return embedScriptPromise;
};

export const initAgent = async ({
  agentId,
  customizations = {},
  customAvatarUrl: customAvatarURL = '',
  ...theme
}, signal) => {
  const { PLATFORM, PROVIDER_URL } = platformSettings;

  if (!agentId || !getEmbedSource() || !await loadAgentEmbedScript()
    || signal?.aborted || !document.getElementById('agent-preview-root')) return null;

  return global.AgentInitializer?.init({
    rootId: 'agent-preview-root',
    formID: agentId,
    queryParams: ['skipWelcome=1', 'isAIAgentAllowed=1', 'wordpressChatbotPreview=1'],
    domain: Object.values(PLATFORMS).includes(PLATFORM) ? PROVIDER_URL : global.location.origin,
    isInitialOpen: global.innerWidth > 1024,
    isDraggable: false,
    ...getPreviewDesign(theme),
    ...(customizations.layout === VISIBILITY_LAYOUT.EXTENDED.value && { embedModeVariant: '4.2' }),
    variant: false,
    ...(customAvatarURL && { customAvatarURL }),
    customizations: { ...customizations }
  });
};
