/** Copies some words. Some browsers refuse the usual way, so there's an older one behind it. Says whether it worked. */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const box = document.createElement("textarea");
    box.value = text;
    box.readOnly = true;
    box.style.cssText = "position:fixed;top:0;left:0;opacity:0;font-size:16px";
    // An open window only lets things inside it be selected.
    (document.querySelector("dialog[open]") ?? document.body).append(box);
    box.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      // Neither way is allowed here.
    }
    box.remove();
    return ok;
  }
}
