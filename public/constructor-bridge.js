/**
 * Work2Job - Constructor Bridge
 *
 * Puente opcional entre el constructor (public/constructor.html) y la app.
 * - Si el constructor se abre dentro de /constructor, la app le pasa los
 *   módulos del panel, carga/guarda el estado en Firestore y sube las
 *   imágenes a Storage.
 * - Si se abre directo (/constructor.html), todo sigue funcionando como
 *   antes: localStorage + imágenes embebidas.
 *
 * Este archivo se carga después de los scripts originales del constructor.
 */
(function () {
  'use strict';

  var parentWin = window.parent && window.parent !== window ? window.parent : null;
  if (!parentWin) return;

  var ORIGIN = window.location.origin;
  var params = new URLSearchParams(window.location.search);

  var ctx = {
    panelId: params.get('panel') || 'landing',
    persist: false,
    applyingRemote: false,
  };

  var pendingUploads = Object.create(null);
  var uploadSeq = 0;
  var currentUploadPath = null;
  var postTimer = null;

  // ==========================================
  // MENSAJES AL HOST
  // ==========================================

  function post(message) {
    try {
      parentWin.postMessage(Object.assign({ source: 'w2j-builder' }, message), ORIGIN);
    } catch (error) {
      // El host pudo haberse cerrado.
    }
  }

  function postState() {
    if (!ctx.persist || ctx.applyingRemote) return;
    post({ type: 'state', state: S });
  }

  function queuePostState() {
    if (!ctx.persist || ctx.applyingRemote) return;
    clearTimeout(postTimer);
    postTimer = setTimeout(postState, 450);
  }

  // ==========================================
  // ENVOLVER GUARDADO (localStorage -> host)
  // ==========================================

  var originalSave = save;
  save = function () {
    originalSave();
    queuePostState();
  };

  // ==========================================
  // ENVOLVER SUBIDA DE IMÁGENES
  // ==========================================

  var originalOpenPicker = openPicker;
  openPicker = function (path, opts) {
    currentUploadPath = path;
    return originalOpenPicker(path, opts);
  };

  var originalReadImg = readImg;
  readImg = function (file, maxW, png) {
    return originalReadImg(file, maxW, png).then(function (dataUrl) {
      // Sin host o sin persistencia: se conserva el comportamiento local.
      if (!ctx.persist) return dataUrl;

      return new Promise(function (resolve) {
        var id = 'up-' + ++uploadSeq;
        var timer = setTimeout(function () {
          delete pendingUploads[id];
          resolve(dataUrl);
        }, 20000);

        pendingUploads[id] = {
          resolve: function (url) {
            clearTimeout(timer);
            delete pendingUploads[id];
            resolve(url || dataUrl);
          },
        };

        post({
          type: 'upload',
          id: id,
          path: currentUploadPath || 'image',
          dataUrl: dataUrl,
          name: file && file.name ? file.name : 'imagen',
          contentType: file && file.type ? file.type : 'image/jpeg',
        });
      });
    });
  };

  // ==========================================
  // MÓDULOS DEL PANEL
  // ==========================================

  var ALL_SECTION_TYPES = Object.assign({}, SEC_TYPES);

  function applyModules(moduleIds) {
    if (!Array.isArray(moduleIds) || moduleIds.length === 0) return;
    // Restauramos el catálogo base por si el panel cambió entre inits.
    Object.keys(ALL_SECTION_TYPES).forEach(function (type) {
      if (!SEC_TYPES[type]) SEC_TYPES[type] = ALL_SECTION_TYPES[type];
    });
    // No eliminamos tipos que ya estén en uso: así un borrador antiguo no
    // rompe al renderizar. Solo ocultamos los que no se usan.
    var used = Object.create(null);
    (S.sections || []).forEach(function (section) {
      if (section && section.type) used[section.type] = true;
    });
    Object.keys(ALL_SECTION_TYPES).forEach(function (type) {
      if (moduleIds.indexOf(type) === -1 && !used[type]) delete SEC_TYPES[type];
    });
    renderPane();
  }

  // Si se abre directo con ?modules=text,imagetext,...
  var modulesParam = params.get('modules');
  if (modulesParam) {
    applyModules(modulesParam.split(',').map(function (id) { return id.trim(); }));
  }

  // ==========================================
  // MENSAJES DESDE EL HOST
  // ==========================================

  window.addEventListener('message', function (event) {
    if (event.source !== parentWin) return;
    var data = event.data || {};
    if (data.source !== 'w2j-host') return;

    if (data.type === 'init') {
      ctx.panelId = data.panelId || ctx.panelId;
      ctx.persist = !!data.persist;
      applyModules(data.modules);

      if (data.state && Array.isArray(data.state.sections)) {
        ctx.applyingRemote = true;
        S = data.state;
        render();
        renderPane();
        ctx.applyingRemote = false;
        clearTimeout(postTimer);
      } else if (ctx.persist) {
        // El host aún no tiene borrador: le mandamos el estado actual.
        postState();
      }
      return;
    }

    if (data.type === 'uploaded' || data.type === 'upload-failed') {
      var pending = pendingUploads[data.id];
      if (pending) pending.resolve(data.type === 'uploaded' ? data.url : null);
      return;
    }

    if (data.type === 'persist') {
      ctx.persist = !!data.persist;
      return;
    }
  });

  // ==========================================
  // AVISAR AL HOST
  // ==========================================

  post({ type: 'ready', panelId: ctx.panelId });

  // Si el host no responde, seguimos en modo local sin bloquear nada.
  window.__W2J_BUILDER_BRIDGE__ = {
    getState: function () { return S; },
    setPersist: function (value) { ctx.persist = !!value; },
  };
})();
