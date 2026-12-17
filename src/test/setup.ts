import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';
import { resetAuthMock } from '@/features/auth/api/auth-mock';
import { tokenStore } from '@/services/api/token-store';

// jsdom n'implémente pas l'API modale de <dialog> : émulation minimale de l'attribut `open`.
if (typeof HTMLDialogElement !== 'undefined' && !HTMLDialogElement.prototype.showModal) {
  HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
    this.removeAttribute('open');
    this.dispatchEvent(new Event('close'));
  };
}

// jsdom ne fournit pas matchMedia (utilisé par le menu mobile).
if (!window.matchMedia) {
  window.matchMedia = (query: string) =>
    ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      addListener: () => undefined,
      removeListener: () => undefined,
      dispatchEvent: () => false,
    }) as MediaQueryList;
}

afterEach(() => {
  cleanup();
  // Chaque test repart d'une session anonyme et des comptes de démonstration d'origine.
  tokenStore.clear();
  resetAuthMock();
  window.localStorage.clear();
  window.sessionStorage.clear();
});
