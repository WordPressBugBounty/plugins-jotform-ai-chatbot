/* global jaicPluginData */
document.addEventListener('DOMContentLoaded', () => {
  const { pluginFile } = jaicPluginData;
  const { __ } = window.wp.i18n;
  const modal = document.getElementById('jaic_deactivate_modal');
  const deactivateRow = document.querySelector(`tr[data-plugin="${CSS.escape(pluginFile)}"]`);
  // The WordPress link remains usable when the browser has no dialog support.
  if (typeof modal?.showModal !== 'function' || !deactivateRow) return;

  const form = modal.querySelector('#jaic_deactivate_form');
  const submitButton = form.querySelector('button[type="submit"]');
  const cancelButton = form.querySelector('button[type="button"]');
  const detailWrapper = form.querySelector('#jaic_detail_text_wrapper');
  const detailInput = form.querySelector('#jaic_detail_text');
  const detailLabel = form.querySelector('#jaic_detail_text_label');
  const status = modal.querySelector('#jaic_deactivate_status');

  const detailQuestions = new Map([
    ['not_working', __('Please describe where it failed', 'jotform-ai-chatbot')],
    ['missing_features', __('Which features are missing for you?', 'jotform-ai-chatbot')],
    ['better_alternative', __('Which alternative did you switch to?', 'jotform-ai-chatbot')],
    ['other', __('Tell us more…', 'jotform-ai-chatbot')]
  ]);

  let deactivateLink;
  let isSubmitting = false;

  function updateSubmitButton() {
    submitButton.disabled = isSubmitting
      || !form.querySelector('input[name="q4_feedback"]:checked')
      || (detailInput.required && detailInput.value.trim() === '');
  }

  deactivateRow.addEventListener('click', event => {
    const link = event.target.closest('.deactivate a');
    if (!link) return;

    event.preventDefault();
    if (modal.open) return;

    deactivateLink = link;
    modal.showModal();
    modal.scrollTop = 0;
  });

  form.addEventListener('change', ({ target }) => {
    if (target.name !== 'q4_feedback') return;

    const option = target.closest('.jaic_option');
    const reason = option.dataset.id;
    const question = detailQuestions.get(reason);
    detailInput.value = '';
    detailInput.required = reason === 'other';
    detailWrapper.hidden = !question;

    if (question) {
      detailLabel.textContent = question;
      option.after(detailWrapper);
    }
    updateSubmitButton();
  });

  detailInput.addEventListener('input', updateSubmitButton);

  cancelButton.addEventListener('click', () => modal.close());
  modal.addEventListener('cancel', event => {
    if (isSubmitting) event.preventDefault();
  });
  modal.addEventListener('close', () => {
    form.reset();
    detailWrapper.hidden = true;
    detailInput.required = false;
    updateSubmitButton();
    deactivateLink?.focus();
  });

  form.addEventListener('submit', event => {
    updateSubmitButton();
    if (submitButton.disabled) {
      event.preventDefault();
      return;
    }

    isSubmitting = true;
    updateSubmitButton();
    cancelButton.disabled = true;
    form.classList.add('jaic_submitting');
    status.textContent = __('Submitting feedback and deactivating the plugin…', 'jotform-ai-chatbot');

    // Allow the native feedback form to submit to its hidden frame before navigating.
    const deactivateUrl = deactivateLink.href;
    setTimeout(() => {
      window.location.href = deactivateUrl;
    }, 1500);
  });

  updateSubmitButton();
});
