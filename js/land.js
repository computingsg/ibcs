/* Loads the content of the land named in the address (lesson.html?q=B2.3 loads content/B2.js).
   It must be an ordinary <script> in the head, without defer, because it writes the next script tag as the page is read.
   The tag that it writes has defer, like every other script on the page, so the land's content still runs in its place:
   after content/helpers.js and before js/pages.js. */
(() => {
  const q = new URLSearchParams(location.search).get('q') || 'A1.1';
  const land = (q.match(/^[AB][1-4]/) || ['A1'])[0];
  const v = ((document.currentScript && document.currentScript.src.match(/\?v=[\w.-]+/)) || [''])[0];
  document.write('<script defer src="content/' + land + '.js' + v + '"><\/script>');
})();
