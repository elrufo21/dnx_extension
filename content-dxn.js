const BUTTON_ID = "sgo-dxn-capture-button";
let sending = false;

const safeText = (node) => (node?.textContent || "").trim();
const normalizeCode = (value) => String(value || "").trim().toUpperCase();
const parseNumber = (value) => {
  const chunks = String(value || "").match(/-?\d+(?:[.,]\d+)?/g) || [];
  return chunks.reduce((total, chunk) => {
    const parsed = Number(chunk.replace(",", "."));
    return Number.isFinite(parsed) ? total + parsed : total;
  }, 0);
};
const readText = (selector) => safeText(document.querySelector(selector));
const readMemberCode = () =>
  readText("#section-6").match(/No\.\s*de\s*Membres[ií]a\s*:?\s*([A-Z0-9-]+)/i)?.[1]?.trim() ||
  readText("#section-6 .fright.left-align")
    .replace("Miembro Telefono", "#")
    .replace("Miembro Teléfono", "#")
    .replace("No. de Membresia", "")
    .replace(":", "")
    .split("#")[0]
    .trim();

function parseCapture() {
  const section = document.getElementById("section-6");
  const table = section?.querySelector("table") || document.querySelector("table");
  const ruc = readText("#section-1 .medium-font.center-align");
  const discountText = readText("#discount .sections.summary")
    .replace("DISCOUNT", "")
    .trim();

  const lines = table
    ? Array.from(table.querySelectorAll("tr"))
        .slice(1)
        .map((row) => {
          const cells = Array.from(row.querySelectorAll("td"));
          return {
            code: normalizeCode(cells[0]?.textContent),
            quantity: parseNumber(cells[5]?.textContent),
          };
        })
        .filter((line) => line.code && line.quantity > 0)
    : [];

  return {
    transactionNumber: readText("#section-6 .center.medium-font"),
    memberCode: readMemberCode(),
    customerName:
      readText("#section-2 .fleft") || readText("#section-3 .fleft"),
    ruc,
    date: readText(
      ruc.toUpperCase().includes("FACTURA")
        ? "#section-5 .fleft"
        : "#section-3 .fleft",
    ),
    discount: parseNumber(discountText),
    lines,
  };
}

function injectButton() {
  if (document.getElementById(BUTTON_ID)) return;
  if (!document.getElementById("section-6")) return;

  const button = document.createElement("button");
  button.id = BUTTON_ID;
  button.type = "button";
  button.textContent = "Enviar a SGO";
  button.style.cssText = [
    "position:fixed",
    "right:16px",
    "top:16px",
    "z-index:2147483647",
    "background:#0f172a",
    "color:white",
    "border:0",
    "border-radius:6px",
    "padding:10px 14px",
    "font:600 13px Arial,sans-serif",
    "box-shadow:0 6px 18px rgba(15,23,42,.25)",
    "cursor:pointer",
  ].join(";");

  button.addEventListener("click", () => {
    if (sending) return;
    const payload = parseCapture();
    if (!payload.lines.length) {
      alert("SGO: no se encontraron productos en esta pantalla.");
      return;
    }

    sending = true;
    button.disabled = true;
    button.textContent = "Enviando...";
    chrome.runtime.sendMessage(
      { type: "SGO_DXN_CAPTURE_SEND", payload },
      (response) => {
        sending = false;
        button.disabled = false;
        button.textContent = "Enviar a SGO";
        if (chrome.runtime.lastError) {
          alert(`SGO: ${chrome.runtime.lastError.message}`);
          return;
        }
        if (!response?.ok) alert("SGO: no se pudo enviar la captura.");
      },
    );
  });

  document.documentElement.appendChild(button);
}

injectButton();
new MutationObserver(injectButton).observe(document.documentElement, {
  childList: true,
  subtree: true,
});
