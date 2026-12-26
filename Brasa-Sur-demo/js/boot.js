/* boot.js: se carga en <head>, antes del primer pintado.
   Marca que hay JavaScript para que el CSS pueda preparar las entradas
   sin parpadeo. Sin JS, todo el contenido queda visible. */
(function () {
  var root = document.documentElement;
  root.classList.remove('no-js');
  root.classList.add('js');
})();
