/* Quiz Master Rwanda — Pi Network Authentication
 * Release 4.5.1
 * Pi access tokens stay in memory and are sent only to the same-origin verifier.
 * They are never written to browser storage or intentionally logged.
 */
(() => {
  "use strict";

  const button = document.getElementById("piLoginBtn");
  const status = document.getElementById("piAuthStatus");
  const account = document.getElementById("piAccountName");

  if (!button || !status) return;

  const AUTH_TIMEOUT_MS = 45000;
  const VERIFY_TIMEOUT_MS = 12000;

  let initialized = false;
  let busy = false;

  function setStatus(message, kind) {
    status.textContent = message;
    status.dataset.state = kind || "info";
  }

  function setBusy(value) {
    busy = value;
    button.disabled = value;
    button.textContent = value ? "Connecting to Pi…" : "Sign in with Pi";
    button.setAttribute("aria-busy", value ? "true" : "false");
  }

  function initPi() {
    if (initialized) return true;

    if (!window.Pi || typeof window.Pi.init !== "function") {
      setStatus(
        "Pi sign-in is available inside Pi Browser. You can still use the quiz without signing in.",
        "notice"
      );
      return false;
    }

    try {
      window.Pi.init({ version: "2.0", sandbox: false });
      initialized = true;
      return true;
    } catch (_) {
      setStatus(
        "Pi SDK could not initialize. Update Pi Browser, reload this page and try again.",
        "error"
      );
      return false;
    }
  }

  function withTimeout(promise, milliseconds, message) {
    let timer;

    const timeout = new Promise((_, reject) => {
      timer = window.setTimeout(() => reject(new Error(message)), milliseconds);
    });

    return Promise.race([promise, timeout]).finally(() => {
      window.clearTimeout(timer);
    });
  }

  async function verifyWithServer(accessToken) {
    const response = await fetch("/api/pi/verify", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${accessToken}`
      },
      credentials: "same-origin",
      cache: "no-store",
      signal: AbortSignal.timeout(VERIFY_TIMEOUT_MS),
      body: "{}"
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok || result.verified !== true || !result.user || !result.user.uid) {
      throw new Error(
        result.message || `Server verification failed (HTTP ${response.status}).`
      );
    }

    return result.user;
  }

  button.addEventListener("click", async () => {
    if (busy) return;
    if (!initPi()) return;

    setBusy(true);
    setStatus(
      "Requesting Pi authentication. Approve the request in Pi Browser if prompted…",
      "info"
    );

    let accessToken = "";

    try {
      const auth = await withTimeout(
        window.Pi.authenticate(
          ["username"],
          () => {
            // This app has no purchase or payment feature. Do not pretend to
            // complete a payment from an unrelated or earlier integration.
            setStatus(
              "Pi reported an incomplete payment. Quiz Master has no payment feature; contact support if you previously started a purchase.",
              "notice"
            );
          }
        ),
        AUTH_TIMEOUT_MS,
        "Pi authentication timed out. Check Pi Browser, your internet connection and the app's Developer Portal configuration, then retry."
      );

      accessToken = auth && typeof auth.accessToken === "string"
        ? auth.accessToken
        : "";

      if (!accessToken) {
        throw new Error("Pi did not return an access token. Please retry in Pi Browser.");
      }

      setStatus("Pi responded. Verifying your Pioneer account securely…", "info");

      const verifiedUser = await verifyWithServer(accessToken);

      if (account) {
        account.textContent = verifiedUser.username
          ? `Signed in as ${verifiedUser.username}`
          : "Pi account verified";
      }

      setStatus(
        "Pi account successfully verified. You can continue learning.",
        "success"
      );
      button.textContent = "Pi account verified";
      button.disabled = true;
      button.setAttribute("aria-busy", "false");
    } catch (error) {
      const message = error && error.message
        ? error.message
        : "Pi sign-in was not completed. Please retry in Pi Browser.";

      setStatus(message, "error");
      setBusy(false);
    } finally {
      // Drop the in-memory reference as soon as verification is finished.
      accessToken = "";
    }
  });

  // The SDK script is loaded in index.html before this deferred script runs.
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initPi, { once: true });
  } else {
    initPi();
  }
})();
