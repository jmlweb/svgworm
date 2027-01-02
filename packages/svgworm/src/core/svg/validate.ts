import { DiagnosticCode, type Diagnostic } from '../errors.ts';
import {
  getDocumentElement,
  getTextContent,
  isElement,
  walkElements,
  type XastElement,
  type XastRoot,
} from './tree.ts';

const utf8 = new TextDecoder('utf-8', { fatal: true });

export type DecodeResult =
  | { readonly ok: true; readonly text: string }
  | { readonly ok: false; readonly error: Diagnostic };

export const decodeSource = (bytes: Uint8Array, file: string): DecodeResult => {
  try {
    return { ok: true, text: utf8.decode(bytes) };
  } catch {
    return {
      ok: false,
      error: {
        code: DiagnosticCode.INVALID_ENCODING,
        file,
        message: 'file is not valid UTF-8',
      },
    };
  }
};

// Anything a browser could load from outside the sprite is a reference we refuse (contract:
// "Must not contain scripts or external references").
const URL_FUNCTION = /url\(\s*(['"]?)(.*?)\1\s*\)/gi;

// Elements that run code or embed another document. Matched on the local name, because a
// prefixed `<x:script xmlns:x="…">` is still a script to the browser and svgo keeps it.
const FORBIDDEN_ELEMENTS = new Set([
  'script',
  'foreignobject',
  'iframe',
  'object',
  'embed',
  'audio',
  'video',
  'canvas',
  'handler',
  'listener',
  // HTML elements an SVG can carry in another namespace: they load documents or images,
  // retarget every relative URL on the page, or submit forms once the sprite is in the page.
  'frame',
  'frameset',
  'portal',
  'applet',
  'base',
  'meta',
  'link',
  'img',
  'picture',
  'source',
  'track',
  'form',
  'input',
  'button',
  'textarea',
  'select',
  'template',
]);

// Attributes that load a URL on HTML elements. An SVG never needs them, so any value that is
// not a fragment is an external reference.
const LOADING_ATTRIBUTES = new Set([
  'src',
  'data',
  'action',
  'formaction',
  'poster',
]);

// SMIL can rewrite any attribute; these two retarget a link or add a handler at runtime.
const ANIMATING_ELEMENTS = new Set(['set', 'animate']);

// Only raster `data:` images are allowed in `href`; an SVG data URL is a document.
const RASTER_DATA_URL = /^data:image\/(?:png|jpe?g|gif|webp|avif)[;,]/i;

const localName = (name: string): string =>
  name.slice(name.lastIndexOf(':') + 1).toLowerCase();

// Matched on the local name, because any prefix bound to the XLink namespace (`l:href`) is a
// link to the browser, and svgo rewrites it to a plain `href` in the sprite.
const isLinkAttribute = (name: string): boolean => localName(name) === 'href';

// CSS lets `url(` be written as `\75rl(`; scan the decoded text, not the escaped one.
const unescapeCss = (value: string): string =>
  value.replaceAll(
    /\\([0-9a-f]{1,6})\s?|\\(.)/gi,
    (_, hex: string | undefined, char: string | undefined) => {
      if (hex === undefined) return char ?? '';
      const codePoint = Number.parseInt(hex, 16);
      return codePoint > 0x10ffff ? '�' : String.fromCodePoint(codePoint);
    },
  );

const findExternalUrls = (value: string): readonly string[] =>
  [...unescapeCss(value).matchAll(URL_FUNCTION)]
    .map((match) => (match[2] ?? '').trim())
    .filter((target) => !target.startsWith('#') && !/^data:/i.test(target));

const isExternalHref = (value: string): boolean => {
  const target = value.trim();
  return !target.startsWith('#') && !/^data:/i.test(target);
};

// Browsers skip control characters and whitespace inside a scheme (`java\tscript:`).
const runsScript = (value: string): boolean =>
  // oxlint-disable-next-line no-control-regex -- the control characters are the point
  /^(?:javascript|vbscript):/i.test(value.replaceAll(/[\s\u0000-\u001f]/g, ''));

// `url(#id)` with optional quotes, the internal form `renameIds` rewrites.
const INTERNAL_URL = /url\(\s*(['"]?)#([^'")\s]+)\1\s*\)/g;
// SMIL timing names an element as `id.event` (`intro.end`, `a.begin+1s`), in a `;` list. A
// letter after the dot tells it apart from a clock value such as `0.5s`, as in `renameIds`.
const TIMING_TARGET = /^\s*([^\s.;+-]+)\.([A-Za-z][A-Za-z0-9]*)/;

const collectIds = (document: XastElement): ReadonlySet<string> => {
  const ids = new Set<string>();
  walkElements({ type: 'root', children: [document] }, (element) => {
    const id = element.attributes.id;
    if (id !== undefined) ids.add(id);
  });
  return ids;
};

/**
 * Finds every internal reference to an id the file does not define: `href`, `url(#…)` in an
 * attribute or a `<style>`, and SMIL `begin`/`end`. The browser renders such a reference as
 * nothing, and `renameIds` cannot scope it, so it is an error, not a silent blank icon.
 */
const findMissingReferences = (
  document: XastElement,
  file: string,
): readonly Diagnostic[] => {
  const ids = collectIds(document);
  const errors: Diagnostic[] = [];
  const add = (message: string): void => {
    errors.push({ code: DiagnosticCode.MISSING_REFERENCE, file, message });
  };
  const checkUrls = (owner: string, value: string): void => {
    [...unescapeCss(value).matchAll(INTERNAL_URL)].forEach((match) => {
      const id = match[2] ?? '';
      if (!ids.has(id)) {
        add(
          `${owner} references "url(#${id})", but the file does not define id "${id}"`,
        );
      }
    });
  };
  walkElements({ type: 'root', children: [document] }, (element) => {
    const owner = `<${element.name}>`;
    if (localName(element.name) === 'style') {
      checkUrls(owner, getTextContent(element));
    }
    Object.entries(element.attributes).forEach(([attribute, value]) => {
      if (isLinkAttribute(attribute)) {
        const id = /^#(.+)$/.exec(value.trim())?.[1];
        if (id !== undefined && !ids.has(id)) {
          add(
            `${owner} ${attribute}="${value}" points to id "${id}", which the file does not define`,
          );
        }
        return;
      }
      if (attribute === 'begin' || attribute === 'end') {
        value.split(';').forEach((part) => {
          const match = TIMING_TARGET.exec(part);
          const id = match?.[1];
          if (id !== undefined && !ids.has(id)) {
            add(
              `${owner} ${attribute} references "${id}.${match?.[2] ?? ''}", but the file does not define id "${id}"`,
            );
          }
        });
        return;
      }
      checkUrls(`${owner} ${attribute}`, value);
    });
  });
  return errors;
};

/** Checks the raw tree of one input. Returns every problem found. */
export const validateTree = (
  root: XastRoot,
  file: string,
): readonly Diagnostic[] => {
  const document = getDocumentElement(root);
  if (document?.name !== 'svg') {
    return [
      {
        code: DiagnosticCode.NOT_SVG_ROOT,
        file,
        message:
          document === undefined
            ? 'file has no root element'
            : `root element is <${document.name}>, expected <svg>`,
      },
    ];
  }
  // svgo's parser accepts several root elements, which XML does not allow. Everything after
  // this point looks at the first one only, so a second one must not get through.
  const [, extraRoot] = root.children.filter(isElement);
  if (extraRoot !== undefined) {
    return [
      {
        code: DiagnosticCode.INVALID_XML,
        file,
        message: `file has more than one root element: <${extraRoot.name}> follows the root <svg>`,
      },
    ];
  }
  const errors: Diagnostic[] = [];
  const add = (code: Diagnostic['code'], message: string): void => {
    errors.push({ code, file, message });
  };
  const check = (owner: string, attribute: string, value: string): void => {
    if (runsScript(value)) {
      add(
        DiagnosticCode.FORBIDDEN_ATTRIBUTE,
        `<${owner}> ${attribute} runs script`,
      );
    }
    if (localName(attribute) === 'srcdoc') {
      add(
        DiagnosticCode.FORBIDDEN_ATTRIBUTE,
        `<${owner}> ${attribute} embeds a document`,
      );
    }
    if (LOADING_ATTRIBUTES.has(localName(attribute)) && isExternalHref(value)) {
      add(
        DiagnosticCode.EXTERNAL_REFERENCE,
        `<${owner}> ${attribute}="${value}" points outside the file`,
      );
    }
    if (isLinkAttribute(attribute)) {
      const target = value.trim();
      if (isExternalHref(target)) {
        add(
          DiagnosticCode.EXTERNAL_REFERENCE,
          `<${owner}> ${attribute}="${value}" points outside the file`,
        );
      } else if (/^data:/i.test(target) && !RASTER_DATA_URL.test(target)) {
        add(
          DiagnosticCode.FORBIDDEN_ATTRIBUTE,
          `<${owner}> ${attribute} is a data: URL that is not a PNG, JPEG, GIF, WebP or AVIF image`,
        );
      }
    }
    findExternalUrls(value).forEach((target) => {
      add(
        DiagnosticCode.EXTERNAL_REFERENCE,
        `<${owner}> ${attribute} references "${target}" outside the file`,
      );
    });
  };
  walkElements({ type: 'root', children: [document] }, (element) => {
    const local = localName(element.name);
    if (FORBIDDEN_ELEMENTS.has(local)) {
      add(DiagnosticCode.FORBIDDEN_ELEMENT, `<${element.name}> is not allowed`);
    }
    if (local === 'style') {
      findExternalUrls(getTextContent(element)).forEach((target) => {
        add(
          DiagnosticCode.EXTERNAL_REFERENCE,
          `<style> references "${target}" outside the file`,
        );
      });
    }
    if (ANIMATING_ELEMENTS.has(local)) {
      const target = (element.attributes.attributeName ?? '').trim();
      if (isLinkAttribute(target) || /^on/i.test(target)) {
        add(
          DiagnosticCode.FORBIDDEN_ATTRIBUTE,
          `<${element.name}> animates ${target}, which could load or run something at runtime`,
        );
      }
    }
    Object.entries(element.attributes).forEach(([attribute, value]) => {
      if (/^on/i.test(attribute)) {
        add(
          DiagnosticCode.FORBIDDEN_ATTRIBUTE,
          `<${element.name}> ${attribute} is an event handler`,
        );
      }
      check(element.name, attribute, value);
    });
  });
  return [...errors, ...findMissingReferences(document, file)];
};
