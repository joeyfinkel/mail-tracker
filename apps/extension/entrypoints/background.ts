import { handleExtensionRequest } from '@/src/lib/background';

import type { ExtensionRequest, ExtensionResponse } from '@/src/lib/messages';

export default defineBackground(() => {
  browser.runtime.onMessage.addListener((request: ExtensionRequest, _sender, sendResponse: (response: ExtensionResponse) => void) => {
    void handleExtensionRequest(request).then(sendResponse);

    // Returning true keeps the channel open for the asynchronous response in both Chrome and Firefox.
    return true;
  });
});
