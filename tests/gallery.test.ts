import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { BRANDS, experienceMark } from "@/lib/brands";
import { GALLERY_EVENTS } from "@/lib/gallery/events";
import { PHOTO_SIZES } from "@/lib/gallery/sizes";
import { TRAVEL_PLACES } from "@/lib/travel/places";

/**
 * Guards the photo galleries and logos: a missing file, a wrong size or an
 * orphan used to show up only as a broken page after deploy.
 */

const ROOT = path.resolve(__dirname, "..");
const GALLERY_DIR = path.join(ROOT, "public", "gallery");
const LOGO_DIR = path.join(ROOT, "public", "logos");
/** Photos are resized copies; anything bigger slows the page for everyone */
const MAX_PHOTO_BYTES = 500 * 1024;
const MAX_LOGO_BYTES = 120 * 1024;

const photoFiles = readdirSync(GALLERY_DIR).filter((f) =>
  /\.(jpe?g|png|webp)$/i.test(f),
);

/** Reads width and height from a JPEG's start-of-frame marker, with no image library. */
function jpegSize(file: string): [number, number] {
  const buf = readFileSync(file);
  let i = 2;
  while (i < buf.length) {
    if (buf[i] !== 0xff) {
      i++;
      continue;
    }
    const marker = buf[i + 1] as number;
    if (
      marker >= 0xc0 &&
      marker <= 0xcf &&
      ![0xc4, 0xc8, 0xcc].includes(marker)
    ) {
      return [buf.readUInt16BE(i + 7), buf.readUInt16BE(i + 5)];
    }
    i += 2 + buf.readUInt16BE(i + 2);
  }
  throw new Error(`No size found in ${file}`);
}

describe("gallery photos", () => {
  it("every photo file has a size entry, and every size entry has a file", () => {
    const files = new Set(photoFiles);
    const missingSize = photoFiles.filter((f) => !PHOTO_SIZES[f]);
    const missingFile = Object.keys(PHOTO_SIZES).filter((f) => !files.has(f));
    assert.deepEqual(
      missingSize,
      [],
      "files without an entry in lib/gallery/sizes.ts",
    );
    assert.deepEqual(
      missingFile,
      [],
      "size entries without a file in public/gallery",
    );
  });

  it("recorded sizes match the real image sizes", () => {
    const wrong = photoFiles
      .filter((f) => /\.jpe?g$/i.test(f) && PHOTO_SIZES[f])
      .filter((f) => {
        const [w, h] = jpegSize(path.join(GALLERY_DIR, f));
        const [sw, sh] = PHOTO_SIZES[f] as readonly [number, number];
        return w !== sw || h !== sh;
      });
    assert.deepEqual(
      wrong,
      [],
      "sizes.ts disagrees with the file (re-run the size export)",
    );
  });

  it("no photo is over the size budget", () => {
    const heavy = photoFiles.filter(
      (f) => statSync(path.join(GALLERY_DIR, f)).size > MAX_PHOTO_BYTES,
    );
    assert.deepEqual(
      heavy,
      [],
      `photos over ${MAX_PHOTO_BYTES / 1024} KB: resize before adding`,
    );
  });

  it("every photo is used by an event, so nothing is shipped for nothing", () => {
    const used = new Set([
      ...GALLERY_EVENTS.flatMap((e) => e.photos.map((p) => p.file)),
      ...TRAVEL_PLACES.flatMap((p) => p.photos ?? []),
    ]);
    const orphans = photoFiles.filter((f) => !used.has(f));
    assert.deepEqual(
      orphans,
      [],
      "photos in public/gallery that no event or place lists",
    );
  });
});

describe("events and travel places", () => {
  it("event slugs are unique", () => {
    const slugs = GALLERY_EVENTS.map((e) => e.slug);
    assert.equal(new Set(slugs).size, slugs.length);
  });

  it("no event lists the same photo twice", () => {
    for (const event of GALLERY_EVENTS) {
      const files = event.photos.map((p) => p.file);
      assert.equal(
        new Set(files).size,
        files.length,
        `duplicate photo in ${event.slug}`,
      );
    }
  });

  it("every event photo has alt text", () => {
    for (const event of GALLERY_EVENTS) {
      for (const photo of event.photos)
        assert.ok(
          photo.alt.trim(),
          `${event.slug}/${photo.file} has no alt text`,
        );
    }
  });

  it("globe photos exist and each place's moment is a real event", () => {
    const slugs = new Set(GALLERY_EVENTS.map((e) => e.slug));
    const files = new Set(photoFiles);
    for (const place of TRAVEL_PLACES) {
      if (place.moment)
        assert.ok(
          slugs.has(place.moment),
          `${place.id} links to unknown event "${place.moment}"`,
        );
      for (const file of place.photos ?? [])
        assert.ok(files.has(file), `${place.id} lists missing photo ${file}`);
    }
  });
});

describe("logos", () => {
  it("every logo a brand or experience card points to exists and is small", () => {
    const files = BRANDS.map((b) => b.logo).filter((f): f is string =>
      Boolean(f),
    );
    for (const company of [
      "Kayaba Labs",
      "Pinnacle Labs",
      "Trestle Academy",
      "Dev3Pack",
      "ICP Hubs Ghana",
      "DevConnect Argentina",
      "Devcon 8 (Ethereum Foundation)",
      "University of Education, Winneba",
      "University of the People",
      "Ghana National Teaching Council",
      "Cisco Networking Academy, GI-KACE",
      "Amazon Web Services",
      "AWS re/Start",
      "Mastercard",
      "Ethereum Foundation, African Onchain Collective",
      "Russian-African Forum-Contest of Young Scientists (UNESCO-auspiced)",
    ]) {
      const mark = experienceMark(company);
      assert.ok(mark, `no experience mark for ${company}`);
      files.push(path.basename(mark.src));
    }
    for (const f of files) {
      const full = path.join(LOGO_DIR, f);
      assert.ok(existsSync(full), `public/logos/${f} is missing`);
      assert.ok(
        statSync(full).size <= MAX_LOGO_BYTES,
        `public/logos/${f} is over ${MAX_LOGO_BYTES / 1024} KB`,
      );
    }
  });
});
