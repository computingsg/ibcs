/* Loads the content of the land named in the address (lesson.html?q=B2.3 loads content/B2.js).
   It must be an ordinary, blocking <script> in the head, because it writes the next script tag as the page is read. */
(() => {
  const q = new URLSearchParams(location.search).get('q') || 'A1.1';
  const land = (q.match(/^[AB][1-4]/) || ['A1'])[0];
  const v = ((document.currentScript && document.currentScript.src.match(/\?v=[\w.-]+/)) || [''])[0];
  document.write('<script src="content/' + land + '.js' + v + '"><\/script>');
})();
