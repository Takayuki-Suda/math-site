import { duel } from './duel.js';
const gl = () => { try { const c = document.createElement('canvas'); return !!(window.WebGL2RenderingContext && c.getContext('webgl2')); } catch (e) { return false; } };
window.KoroDuel = { ok: gl(), duel }; window.dispatchEvent(new Event('koroduel'));
