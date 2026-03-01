import JSZip from "jszip";
import { toast } from "sonner";

export async function downloadFilesAsZip(
  files: { url: string; item: string }[],
  zipName: string
) {
  const zip = new JSZip();

  const promises = files.map((file) =>
    fetch(file.url)
      .then((response) => response.blob())
      .then((blob) => {
        zip.file(file.item, blob);
        return file.item;
      })
      .catch(() => toast.error(`Error downloading ${file.item}`))
  );

  await Promise.all(promises);
  const content = await zip.generateAsync({ type: "blob" });
  const url = window.URL.createObjectURL(content);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${zipName}.zip`;
  document.body.appendChild(a);
  a.click();
  window.URL.revokeObjectURL(url);
  document.body.removeChild(a);
}
