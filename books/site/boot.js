/* Runs before the page is drawn, so it is an ordinary script in the head with no defer.
   When the address names a flat (?u=B2.4.2), the landing page stays hidden while the flat loads. */
if (/[?&]u=/.test(location.search)) document.documentElement.className += ' on-flat';
