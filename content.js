// FormDeck Real-Page Content Script
// Discovers visible form fields on ANY website, safely fills text/select/textarea values
// (skipping password/OTP/CVV fields), and attaches saved files via the DataTransfer API.

(() => {
  if (window.__formPilotInjected) return;
  window.__formPilotInjected = true;

  const SENSITIVE_PATTERN = /\b(otp|one[\s_-]*time|password|passwd|pwd|cvv|cvc|pin\s*number|mpin|security[\s_-]*code)\b/i;

  function isVisible(el) {
    if (!el || el.disabled) return false;
    const style = window.getComputedStyle(el);
    if (style.display === "none" || style.visibility === "hidden" || style.opacity === "0") {
      return false;
    }
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  }

  function isControlUsable(el) {
    if (!el || el.disabled) return false;
    const type = (el.getAttribute("type") || "").toLowerCase();
    if (type === "file") return true;
    if (isVisible(el)) return true;
    // Allow custom-styled radio/checkbox inputs hidden with opacity:0 behind a visible label
    if (type === "radio" || type === "checkbox") {
      if (el.id) {
        const lbl = document.querySelector(`label[for="${CSS.escape(el.id)}"]`);
        if (lbl && isVisible(lbl)) return true;
      }
      const wrap = el.closest("label");
      if (wrap && isVisible(wrap)) return true;
    }
    return false;
  }

  function isSensitiveField(el) {
    const tag = el.tagName.toLowerCase();
    const type = (el.getAttribute("type") || "").toLowerCase();
    if (type === "password" || type === "hidden") return true;
    const meta = [
      el.id,
      el.name,
      el.getAttribute("aria-label"),
      el.getAttribute("placeholder"),
      getFieldLabel(el),
      el.getAttribute("autocomplete"),
    ]
      .filter(Boolean)
      .join(" ");
    if (tag !== "textarea" && SENSITIVE_PATTERN.test(meta)) return true;
    return false;
  }

  function getFieldLabel(el) {
    if (el.id) {
      const explicit = document.querySelector(`label[for="${CSS.escape(el.id)}"]`);
      if (explicit && explicit.textContent) return explicit.textContent.replace(/\s+/g, " ").trim();
    }
    const wrapping = el.closest("label");
    if (wrapping && wrapping.textContent) return wrapping.textContent.replace(/\s+/g, " ").trim();
    const aria = el.getAttribute("aria-label");
    if (aria) return aria.trim();
    const labelledBy = el.getAttribute("aria-labelledby");
    if (labelledBy) {
      const target = document.getElementById(labelledBy);
      if (target?.textContent) return target.textContent.replace(/\s+/g, " ").trim();
    }
    const placeholder = el.getAttribute("placeholder");
    if (placeholder) return placeholder.trim();
    return (el.name || el.id || "Form Field").replace(/[_-]+/g, " ").trim();
  }

  function assignStableId(el, index) {
    if (!el.dataset.fpId) {
      el.dataset.fpId = el.id ? el.id : `fp_field_${index}_${Math.random().toString(36).slice(2, 6)}`;
    }
    return el.dataset.fpId;
  }

  function findElement(fpId) {
    return (
      document.querySelector(`[data-fp-id="${CSS.escape(fpId)}"]`) ||
      document.getElementById(fpId)
    );
  }

  function highlightElement(el) {
    const prevOutline = el.style.outline;
    const prevOffset = el.style.outlineOffset;
    const prevTransition = el.style.transition;
    el.style.transition = "outline-color 140ms ease";
    el.style.outline = "2px solid #3b82f6";
    el.style.outlineOffset = "2px";
    el.scrollIntoView({ behavior: "auto", block: "center" });
    setTimeout(() => {
      el.style.outline = prevOutline;
      el.style.outlineOffset = prevOffset;
      el.style.transition = prevTransition;
    }, 850);
  }

  function setNativeValue(el, value) {
    const tag = el.tagName.toLowerCase();
    if (tag === "select") {
      const wanted = String(value).trim().toLowerCase();
      const option = Array.from(el.options).find(
        (opt) =>
          opt.value.toLowerCase() === wanted ||
          opt.textContent.trim().toLowerCase() === wanted ||
          opt.textContent.trim().toLowerCase().includes(wanted)
      );
      if (option) el.value = option.value;
    } else if (tag === "input" && ((el.type || "").toLowerCase() === "checkbox" || (el.type || "").toLowerCase() === "radio")) {
      const wanted = String(value).trim().toLowerCase();
      const shouldCheck = !["false", "no", "0", "off", "uncheck", ""].includes(wanted);
      if ((el.type || "").toLowerCase() === "radio") {
        el.checked = true;
      } else {
        el.checked = shouldCheck;
      }
    } else if (tag === "textarea") {
      const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value")?.set;
      if (setter) setter.call(el, value);
      else el.value = value;
    } else {
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
      if (setter) setter.call(el, value);
      else el.value = value;
    }
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    el.dispatchEvent(new Event("blur", { bubbles: true }));
  }

  function guessDocSlot(el, label) {
    const txt = `${label} ${el.name || ""} ${el.id || ""} ${el.getAttribute("accept") || ""}`.toLowerCase();
    if (/sign/.test(txt)) return "signature";
    if (/photo|passport\s*size|portrait|selfie|picture/.test(txt)) return "photo";
    if (/aadhaar|aadhar|uid/.test(txt)) return "aadhaar";
    if (/\bpan\b/.test(txt)) return "pan";
    if (/address|bill|utility|proof|poa|domicile/.test(txt)) return "address_proof";
    if ((el.getAttribute("accept") || "").includes("image")) return "photo";
    return "aadhaar";
  }

  function scanFields() {
    const nodes = Array.from(
      document.querySelectorAll("input, select, textarea")
    ).filter((el) => {
      const type = (el.getAttribute("type") || "").toLowerCase();
      if (type === "hidden" || type === "submit" || type === "button" || type === "reset") return false;
      return isControlUsable(el);
    });

    const fields = nodes.map((el, idx) => {
      const fpId = assignStableId(el, idx);
      const tag = el.tagName.toLowerCase();
      const inputType = tag === "input" ? (el.getAttribute("type") || "text").toLowerCase() : tag;
      const label = getFieldLabel(el).slice(0, 80);
      const sensitiveOtp = isSensitiveField(el);
      const isFile = inputType === "file";
      const val = isFile ? el.files?.[0]?.name || "" : el.value || "";

      return {
        id: fpId,
        label,
        type: inputType,
        selector: el.id ? `#${el.id}` : `${tag}[name="${el.name || fpId}"]`,
        placeholder: el.getAttribute("placeholder") || "",
        required: el.required || el.getAttribute("aria-required") === "true",
        options:
          tag === "select"
            ? Array.from(el.options)
                .map((o) => o.textContent.trim())
                .filter(Boolean)
                .slice(0, 30)
            : undefined,
        sensitiveOtp,
        currentValue: sensitiveOtp ? "" : val,
        docSlot: isFile ? guessDocSlot(el, label) : undefined,
        accept: isFile ? el.getAttribute("accept") || "" : undefined,
      };
    });

    return {
      portalTitle: document.title || location.hostname,
      url: location.href,
      fields,
    };
  }

  function dataUrlToFile(dataUrl, fileName, mimeType) {
    const parts = dataUrl.split(",");
    const header = parts[0] || "";
    const base64 = parts[1] || "";
    const matchedMime = header.match(/data:([^;]+);/)?.[1];
    const resolvedMime = mimeType || matchedMime || "application/octet-stream";
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return new File([bytes], fileName, { type: resolvedMime, lastModified: Date.now() });
  }

  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (!message || !message.type) return;

    if (message.type === "FP_SCAN_FIELDS") {
      sendResponse({ ok: true, ...scanFields() });
      return true;
    }

    if (message.type === "FP_FILL_FIELD") {
      const el = findElement(message.fieldId);
      if (!el || isSensitiveField(el)) {
        sendResponse({ ok: false, reason: "missing_or_sensitive" });
        return true;
      }
      setNativeValue(el, message.value);
      highlightElement(el);
      sendResponse({ ok: true });
      return true;
    }

    if (message.type === "FP_ATTACH_FILE") {
      const el = findElement(message.fieldId);
      if (!(el instanceof HTMLInputElement) || el.type !== "file") {
        sendResponse({ ok: false, reason: "not_file_input" });
        return true;
      }
      try {
        const file = dataUrlToFile(message.dataUrl, message.fileName, message.mimeType);
        const dt = new DataTransfer();
        dt.items.add(file);
        el.files = dt.files;
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dispatchEvent(new Event("change", { bubbles: true }));
        highlightElement(el.parentElement || el);
        sendResponse({ ok: true, fileName: file.name, sizeBytes: file.size });
      } catch (err) {
        sendResponse({ ok: false, reason: String(err) });
      }
      return true;
    }

    if (message.type === "FP_FOCUS_FIELD") {
      const el = findElement(message.fieldId);
      if (el) {
        highlightElement(el);
        try {
          el.focus({ preventScroll: true });
        } catch {
          // ignore
        }
        sendResponse({ ok: true });
      } else {
        sendResponse({ ok: false });
      }
      return true;
    }
  });
})();
