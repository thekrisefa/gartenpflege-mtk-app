/** Regeln für Fotos (Vorgabe AP3): JPEG, PNG, HEIC, max. 10 MB je Foto, max. 5 je Hecke/Bereich/Leistung. */

export const PHOTO_MAX_BYTES = 10 * 1024 * 1024; // ANNAHME: 10 MB = 10 MiB
export const PHOTO_MAX_COUNT = 5;

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/heic", "image/heif"]; // ANNAHME: image/heif zählt als HEIC
const ALLOWED_EXTENSIONS = ["jpg", "jpeg", "png", "heic"];

export const PHOTO_ACCEPT = "image/jpeg,image/png,image/heic,.jpg,.jpeg,.png,.heic";

export interface FileLike {
  name: string;
  type: string;
  size: number;
}

function extensionOf(name: string): string {
  const dot = name.lastIndexOf(".");
  return dot < 0 ? "" : name.slice(dot + 1).toLowerCase();
}

/** Liefert eine Fehlermeldung oder null, wenn das Foto erlaubt ist. */
export function checkPhoto(file: FileLike): string | null {
  const type = file.type.toLowerCase();
  // Manche Browser melden bei HEIC keinen Typ; dann zählt die Endung.
  const typeOk = type === "" ? ALLOWED_EXTENSIONS.includes(extensionOf(file.name)) : ALLOWED_TYPES.includes(type);
  if (!typeOk) {
    return `„${file.name}“ hat ein nicht erlaubtes Format. Erlaubt sind JPEG, PNG und HEIC.`;
  }
  if (file.size > PHOTO_MAX_BYTES) {
    return `„${file.name}“ ist größer als 10 MB.`;
  }
  if (file.size === 0) {
    return `„${file.name}“ ist leer.`;
  }
  return null;
}

/** Wählt aus neuen Dateien die erlaubten aus und sammelt Fehlermeldungen. */
export function selectPhotos<T extends FileLike>(
  existingCount: number,
  files: readonly T[],
): { accepted: T[]; errors: string[] } {
  const accepted: T[] = [];
  const errors: string[] = [];
  let overLimit = false;
  for (const file of files) {
    const problem = checkPhoto(file);
    if (problem) {
      errors.push(problem);
    } else if (existingCount + accepted.length >= PHOTO_MAX_COUNT) {
      overLimit = true;
    } else {
      accepted.push(file);
    }
  }
  if (overLimit) errors.push(`Sie können höchstens ${PHOTO_MAX_COUNT} Fotos hinzufügen.`);
  return { accepted, errors };
}
