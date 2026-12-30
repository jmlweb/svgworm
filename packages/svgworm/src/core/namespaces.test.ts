import { describe, expect, it } from 'vitest';

import { compile } from './compile.ts';
import { DiagnosticCode } from './errors.ts';
import { parseSvgTree } from './svg/tree.ts';

const SVG = 'http://www.w3.org/2000/svg';
const XLINK = 'http://www.w3.org/1999/xlink';
const PATH = 'd="M2 2h20v20H2z"';

const svg = (body: string, rootAttributes = ''): string =>
  `<svg xmlns="${SVG}"${rootAttributes} viewBox="0 0 24 24">${body}</svg>`;

/** Compiles `other.svg` between two valid icons: `home` sorts before it, `zebra` after. */
const compileOther = (other: string) =>
  compile(
    Object.entries({
      home: svg(`<path ${PATH}/>`),
      other,
      zebra: svg('<path d="M4 4h16v16H4z"/>'),
    }).map(([name, content]) => ({
      path: `icons/${name}.svg`,
      relativePath: `${name}.svg`,
      content: new TextEncoder().encode(content),
    })),
    { flatten: false, publicPath: '/icons', color: [] },
  );

const spritesOf = (other: string): readonly string[] => {
  const result = compileOther(other);
  if (!result.ok) throw new Error(JSON.stringify(result.errors));
  return result.files
    .filter((file) => file.name.endsWith('.svg'))
    .map((file) => file.content);
};

const errorsOf = (other: string) => {
  const result = compileOther(other);
  return result.ok ? [] : result.errors;
};

/** A plain icon that must give the same bytes as one that carries foreign markup. */
const plain = svg(`<path ${PATH}/>`);

describe('custom namespace prefixes (TSK-127)', () => {
  it.each([
    [
      'an attribute on a child',
      svg(
        `<path svgjs:id="x" ${PATH}/>`,
        ' xmlns:svgjs="http://svgjs.dev/svgjs"',
      ),
    ],
    [
      'an attribute on the root',
      svg(`<path ${PATH}/>`, ' xmlns:f="urn:f" f:bar="1"'),
    ],
    [
      'a declaration on a child',
      svg(`<path xmlns:f="urn:f" f:bar="1" ${PATH}/>`),
    ],
    [
      'an attribute under a prefix bound to the SVG namespace',
      svg(`<path s:fill="red" ${PATH}/>`, ` xmlns:s="${SVG}"`),
    ],
    [
      'a foreign element with its children',
      svg(
        `<f:g><path d="M0 0h1v1z"/></f:g><path ${PATH}/>`,
        ' xmlns:f="urn:f"',
      ),
    ],
    ['a prefixed SVG element', svg(`<s:path ${PATH}/>`, ` xmlns:s="${SVG}"`)],
    [
      'a prefixed SVG root',
      `<s:svg xmlns:s="${SVG}" viewBox="0 0 24 24"><s:path ${PATH}/></s:svg>`,
    ],
  ])('compiles %s to the bytes of the plain icon', (_, other) => {
    expect(spritesOf(other)).toEqual(spritesOf(plain));
  });

  it('keeps the icons after the affected one parseable', () => {
    const [sprite = ''] = spritesOf(
      svg(
        `<path svgjs:id="x" ${PATH}/>`,
        ' xmlns:svgjs="http://svgjs.dev/svgjs"',
      ),
    );
    // The svgo parser is namespace-aware: it rejects an unbound prefix like a browser does.
    expect(parseSvgTree(sprite).ok).toBe(true);
    expect(sprite).toContain(
      '<symbol id="i-zebra" viewBox="0 0 24 24" fill="currentColor"><path d="M4 4h16v16H4z"/></symbol>',
    );
  });

  it('keeps the stack well-formed', () => {
    const files = spritesOf(
      svg(
        `<filter id="b" f:x="1"><feGaussianBlur stdDeviation="2"/></filter><path filter="url(#b)" ${PATH}/>`,
        ' xmlns:f="urn:f"',
      ),
    );
    expect(files).toHaveLength(2);
    expect(files.map((file) => parseSvgTree(file).ok)).toEqual([true, true]);
  });

  it('drops the xlink attributes that svgo leaves on legacy elements', () => {
    const files = spritesOf(
      svg(
        `<filter id="a"><feGaussianBlur stdDeviation="2"/></filter><filter id="b" xlink:href="#a"><feGaussianBlur stdDeviation="1"/></filter><path filter="url(#b)" ${PATH}/>`,
        ` xmlns:xlink="${XLINK}"`,
      ),
    );
    expect(files.join('')).not.toContain('xlink:');
  });

  it('resolves a prefix in its scope, not by its first declaration', () => {
    const [sprite] = spritesOf(
      svg(
        `<defs><path id="a" ${PATH}/></defs><g xmlns:xlink="urn:f" xlink:href="#a"/><use xlink:href="#a"/><g xmlns:p="${SVG}"><p:circle r="3"/></g><p:circle r="4"/>`,
        ` xmlns:xlink="${XLINK}" xmlns:p="urn:p"`,
      ),
    );
    expect(sprite).toMatch(/<use href="#[^"]+"\/>/);
    expect(sprite).toContain('<circle r="3"/>');
    expect(sprite).not.toContain('r="4"');
  });

  it('keeps an unprefixed foreign child foreign when its parent is normalized', () => {
    const [sprite] = spritesOf(
      svg(
        `<g xmlns="urn:f"><s:path ${PATH}/><s:g fill="red"><circle r="3"/><s:circle r="5"/></s:g></g>`,
        ` xmlns:s="${SVG}"`,
      ),
    );
    expect(sprite).toContain(`<path xmlns="${SVG}" ${PATH}/>`);
    expect(sprite).toContain('<circle xmlns="urn:f" r="3"/>');
    expect(sprite).toContain('<circle r="5"/>');
  });

  it('inlines a prefixed <style> like any other', () => {
    expect(
      spritesOf(
        svg(
          `<s:style>.a{fill:red}</s:style><path class="a" ${PATH}/>`,
          ` xmlns:s="${SVG}"`,
        ),
      ),
    ).toEqual(spritesOf(svg(`<path fill="red" ${PATH}/>`)));
  });

  it('reports a reference to an id that only a dropped element defines', () => {
    expect(
      errorsOf(
        svg(
          `<f:defs><path id="a" ${PATH}/></f:defs><use href="#a"/>`,
          ' xmlns:f="urn:f"',
        ),
      ),
    ).toMatchObject([
      { code: DiagnosticCode.MISSING_REFERENCE, file: 'icons/other.svg' },
    ]);
  });

  it('ignores a dangling reference inside a dropped element', () => {
    expect(
      spritesOf(
        svg(
          `<f:g><use href="#gone"/></f:g><path ${PATH}/>`,
          ' xmlns:f="urn:f"',
        ),
      ),
    ).toEqual(spritesOf(plain));
  });

  it('keeps a license comment that sits inside a dropped element', () => {
    const [sprite] = spritesOf(
      svg(
        `<f:info><!-- @license MIT --></f:info><path ${PATH}/>`,
        ' xmlns:f="urn:f"',
      ),
    );
    expect(sprite?.startsWith('<!-- @license MIT -->')).toBe(true);
  });

  it.each([
    ['the SVG namespace', SVG],
    ['another namespace', 'http://www.w3.org/1999/xhtml'],
  ])('still rejects a prefixed script in %s', (_, namespace) => {
    expect(
      errorsOf(svg('<x:script>alert(1)</x:script>', ` xmlns:x="${namespace}"`)),
    ).toMatchObject([{ code: DiagnosticCode.FORBIDDEN_ELEMENT }]);
  });
});
