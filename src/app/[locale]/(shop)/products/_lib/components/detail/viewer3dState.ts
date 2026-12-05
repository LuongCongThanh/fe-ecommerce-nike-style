/**
 * Prototype (ticket 73) state of the 3D Viewer inside the gallery.
 *
 * `image` — the photo shows; nothing of the model is loaded.
 * `loading` — the buyer pressed "Xem 3D"; the canvas is mounted and fetching the model.
 * `ready` — the model drew its first frame.
 * `error` — loading failed; the buyer can retry or go back to the photo.
 *
 * `attempt` changes on every open and retry, so the canvas remounts and refetches instead of
 * reusing a failed loader result.
 */
export type Viewer3DStatus = 'image' | 'loading' | 'ready' | 'error';

export interface Viewer3DState {
  readonly status: Viewer3DStatus;
  readonly attempt: number;
}

export type Viewer3DAction =
  { readonly type: 'open' } | { readonly type: 'loaded' } | { readonly type: 'failed' } | { readonly type: 'retry' } | { readonly type: 'close' };

export const INITIAL_VIEWER3D_STATE: Viewer3DState = { status: 'image', attempt: 0 };

export function viewer3dReducer(state: Viewer3DState, action: Viewer3DAction): Viewer3DState {
  switch (action.type) {
    case 'open':
      return state.status === 'image' ? { status: 'loading', attempt: state.attempt + 1 } : state;
    case 'loaded':
      return state.status === 'loading' ? { ...state, status: 'ready' } : state;
    case 'failed':
      return state.status === 'loading' || state.status === 'ready' ? { ...state, status: 'error' } : state;
    case 'retry':
      return state.status === 'error' ? { status: 'loading', attempt: state.attempt + 1 } : state;
    case 'close':
      return state.status === 'image' ? state : { ...state, status: 'image' };
  }
}
