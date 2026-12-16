---
"@josefinaestevez/ui": minor
---

`Header` takes `menuContent`: shown only in the phone menu (with `menuLabel`), after the links, for controls that wider screens keep in `actions`, such as an account section with the signed-in email, its links and a sign-out button. The app hides its own control in `actions` below `sm`, so a phone has one menu instead of two. With `menuContent` the menu button shows even without `items`, and when every item is `menuOnly` the nav is hidden from `sm` up instead of leaving an empty landmark.
