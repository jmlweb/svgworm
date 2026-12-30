import {
  isElement,
  removeAttribute,
  removeChild,
  renameElement,
  setAttribute,
  walkElements,
  type XastElement,
  type XastParent,
  type XastRoot,
} from './tree.ts';

const SVG_NAMESPACE = 'http://www.w3.org/2000/svg';
const XLINK_NAMESPACE = 'http://www.w3.org/1999/xlink';
const DECLARATION = 'xmlns:';

/** Prefix -> namespace. The empty prefix is the default namespace. */
type Scope = ReadonlyMap<string, string>;

// The assembled sprite declares only the SVG namespace, so that is what an element without
// any declaration ends up in.
const SPRITE_SCOPE: Scope = new Map([['', SVG_NAMESPACE]]);

const splitName = (
  name: string,
): { readonly prefix: string; readonly local: string } => {
  const colon = name.indexOf(':');
  return { prefix: name.slice(0, colon), local: name.slice(colon + 1) };
};

const isPrefixed = (name: string): boolean => name.includes(':');

// `xml:` is bound in every XML document, so it never needs a declaration.
const needsDeclaration = (name: string): boolean =>
  isPrefixed(name) && !name.startsWith('xml:');

const enterScope = (scope: Scope, element: XastElement): Scope => {
  const declared = Object.entries(element.attributes).flatMap(
    ([name, value]): readonly (readonly [string, string])[] => {
      if (name === 'xmlns') return [['', value]];
      return name.startsWith(DECLARATION)
        ? [[name.slice(DECLARATION.length), value]]
        : [];
    },
  );
  return declared.length === 0 ? scope : new Map([...scope, ...declared]);
};

// svgo turns XLink attributes into their SVG 2 form later, so those and their declarations stay.
const isForeignAttribute = (
  name: string,
  value: string,
  scope: Scope,
): boolean => {
  if (!needsDeclaration(name)) return false;
  const namespace = name.startsWith(DECLARATION)
    ? value
    : scope.get(splitName(name).prefix);
  return namespace !== XLINK_NAMESPACE;
};

/**
 * Drops every attribute of a foreign namespace, and writes every prefixed SVG element without
 * its prefix (`<s:path>` becomes `<path>`), because the sprite carries no prefix declarations.
 * Every element that still has a prefix afterwards is foreign: see `dropForeignElements`.
 */
export const normalizeNamespaces = (root: XastRoot): void => {
  // `outputDefault` is the default namespace the parent has once it is written.
  const visit = (
    parent: XastParent,
    parentScope: Scope,
    outputDefault: string | undefined,
  ): void => {
    parent.children.filter(isElement).forEach((element) => {
      const scope = enterScope(parentScope, element);
      Object.entries(element.attributes).forEach(([name, value]) => {
        if (isForeignAttribute(name, value, scope)) {
          removeAttribute(element, name);
        }
      });
      const { prefix, local } = splitName(element.name);
      const isPrefixedSvg =
        isPrefixed(element.name) && scope.get(prefix) === SVG_NAMESPACE;
      if (isPrefixedSvg) renameElement(element, local);
      const namespace = isPrefixedSvg ? SVG_NAMESPACE : scope.get('');
      // Only a renamed element moves between default namespaces; it must not take its
      // unprefixed children along.
      if (namespace !== undefined && namespace !== outputDefault) {
        setAttribute(element, 'xmlns', namespace);
      }
      visit(element, scope, namespace);
    });
  };
  visit(root, SPRITE_SCOPE, SPRITE_SCOPE.get(''));
};

/**
 * Like `walkElements`, without the foreign elements and everything inside them. Expects a tree
 * that went through `normalizeNamespaces`.
 */
export const walkSvgElements = (
  node: XastParent,
  visit: (element: XastElement) => void,
): void => {
  node.children.forEach((child) => {
    if (!isElement(child) || isPrefixed(child.name)) return;
    visit(child);
    walkSvgElements(child, visit);
  });
};

/**
 * Removes every element of a foreign namespace with its content. A browser draws neither.
 * Expects a tree that went through `normalizeNamespaces`.
 */
export const dropForeignElements = (root: XastRoot): void => {
  walkElements(root, (element, parent) => {
    if (isPrefixed(element.name)) removeChild(parent, element);
  });
};

/** Removes the prefixed attributes svgo leaves, such as `xlink:href` on a `<filter>`. */
export const dropPrefixedAttributes = (element: XastElement): void => {
  Object.keys(element.attributes)
    .filter(needsDeclaration)
    .forEach((name) => {
      removeAttribute(element, name);
    });
};
