import { field } from './field.js'; import { stage } from './stage.js';
const gl = () => { try { const c = document.createElement('canvas'); return !!(window.WebGL2RenderingContext && c.getContext('webgl2')); } catch (e) { return false; } };
window.KoroWorld = { ok: gl(), field, stage }; window.dispatchEvent(new Event('koroworld'));
