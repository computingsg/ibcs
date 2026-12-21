/* Starts the page it is loaded on. It stands where an inline <script> used to be, so that the pages can carry a
   security policy that allows no inline script. Use: <script src="js/start.js" data-init="lesson"></script> */
(() => {
  'use strict';
  const START = {
    home: () => window.Pages.home(),
    module: () => window.Pages.module(),
    lesson: () => window.Pages.lesson(),
    journey: () => window.Pages.journey(),
    workshop: () => window.Workshop.init(),
    portfolio: () => window.Portfolio.init()
  };
  const page = document.currentScript && document.currentScript.getAttribute('data-init');
  if (START[page]) START[page]();
})();
