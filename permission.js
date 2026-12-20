// FormDeck Permission Helper Page
// Runs in a regular extension tab so Chrome shows the native Allow Microphone / Camera prompt.

const params = new URLSearchParams(window.location.search);
const requested = params.get("type") || "mic";
const statusEl = document.getElementById("status");
const btnMic = document.getElementById("btn-allow-mic");
const btnCam = document.getElementById("btn-allow-cam");
const btnBoth = document.getElementById("btn-allow-both");

function showStatus(msg, ok) {
  statusEl.textContent = msg;
  statusEl.className = `status ${ok ? "ok" : "err"}`;
}

async function requestMedia(kind) {
  const constraints =
    kind === "cam"
      ? { video: true, audio: false }
      : kind === "both"
      ? { video: true, audio: true }
      : { audio: true, video: false };

  try {
    const stream = await navigator.mediaDevices.getUserMedia(constraints);
    // Immediately release hardware so the Side Panel can open it cleanly
    stream.getTracks().forEach((t) => t.stop());

    const label =
      kind === "cam" ? "Camera" : kind === "both" ? "Microphone & Camera" : "Microphone";
    showStatus(`${label} allowed! You can now go back to the FormDeck Side Panel. Closing this tab…`, true);

    try {
      chrome.runtime.sendMessage({ type: "FP_PERMISSION_GRANTED", kind });
    } catch {
      // ignore if sidepanel closed
    }

    setTimeout(() => {
      window.close();
    }, 1400);
  } catch (err) {
    const name = err?.name || "";
    if (name === "NotAllowedError" || name === "PermissionDeniedError") {
      showStatus(
        "Blocked by Chrome. Click the tune/lock icon in the left side of this address bar → set Microphone & Camera to Allow → then click the button again.",
        false
      );
    } else if (name === "NotFoundError") {
      showStatus("No microphone or camera was detected on this device.", false);
    } else if (name === "NotReadableError") {
      showStatus("Device is currently in use by another app. Close it and try again.", false);
    } else {
      showStatus(`Could not request permission (${name || "unknown error"}). Try again.`, false);
    }
  }
}

btnMic.addEventListener("click", () => requestMedia("mic"));
btnCam.addEventListener("click", () => requestMedia("cam"));
btnBoth.addEventListener("click", () => requestMedia("both"));

// Highlight primary button based on query param
if (requested === "cam") {
  btnCam.textContent = "Allow Camera (Recommended)";
} else if (requested === "both") {
  btnBoth.textContent = "Allow Both (Recommended)";
}

// Attempt immediate prompt on open (works in most Chrome builds; buttons remain as fallback)
requestMedia(requested);
