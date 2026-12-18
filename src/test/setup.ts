import '@testing-library/jest-dom/vitest';
import { cleanup, configure } from '@testing-library/react';
import { afterEach } from 'vitest';
import { resetAuthMock } from '@/features/auth/api/auth-mock';
import { resetDemoStore } from '@/mocks/demo-store';
import { tokenStore } from '@/services/api/token-store';

// Les pages sont chargées à la demande : sous charge (près de 50 fichiers de tests en parallèle), le
// premier import d'un gros module peut dépasser le délai par défaut d'1 s des requêtes find*/waitFor.
configure({ asyncUtilTimeout: 6000 });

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
  resetDemoStore();
  window.localStorage.clear();
  window.sessionStorage.clear();
});
