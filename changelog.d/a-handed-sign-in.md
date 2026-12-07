MINOR

**The browser app takes a sign-in handed to it, so the board's Try it card can open it already signed in.**
The card told a person who to sign in as and gave a password to type, and the app then sent the browser to
the sign-in server Try it runs beside it. On a board somebody hosts, that server is on another machine and
the browser cannot reach it, so a product with sign-in could not be tried at all. The board now asks the
project for one example person's tokens and opens the app with them in the address's fragment, and the
`users-keycloak` feature's new `src/auth/handed.ts` keeps them the way the client library keeps a sign-in
it fetched. The tokens are real ones for the app's own realm and client, and the service checks them as it
checks any other; a sign-in for another realm or client is not kept. The fragment is removed from the
address bar either way. It exists in a development build only: `import.meta.env.DEV` is a constant Vite
removes the code behind when it builds for deployment.

**Catch-up:** `slipwai language upgrade typescript`, then `slipwai migrate`. A browser app with external
users gains `src/auth/handed.ts` and its test, and `src/auth/users.tsx` is replaced. The board's side needs
a slipwai that has the Try it card's *Open as* links.
