/**
 * The two overlays, fetched when first opened. Pointing at or focusing what
 * opens one starts the download, so it is usually there by the click.
 */
export const loadChat = () => import("@/components/chat/chat-panel");
export const loadChallenge = () => import("@/components/challenge/challenge-modal");
