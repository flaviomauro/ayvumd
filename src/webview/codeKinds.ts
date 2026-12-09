// The kinds of words a block of code is coloured by: the same in the editor (language.ts) and in
// a page exported from it (codeColours.ts), so that what has a colour in one has it in the other.
import { tags, type Tag } from '@lezer/highlight';

export type CodeKind = 'keyword' | 'string' | 'number' | 'atom' | 'comment' | 'type' | 'function' | 'property' | 'meta';

/** Each kind with what the parsers of the languages call the words of that kind. No name is in two kinds. */
export const CODE_KINDS: readonly { kind: CodeKind; tags: readonly Tag[] }[] = [
  { kind: 'keyword', tags: [tags.keyword, tags.modifier, tags.operatorKeyword] },
  { kind: 'string', tags: [tags.string, tags.special(tags.string), tags.regexp, tags.character] },
  { kind: 'number', tags: [tags.number, tags.integer, tags.float] },
  { kind: 'atom', tags: [tags.bool, tags.null, tags.atom] },
  { kind: 'comment', tags: [tags.comment, tags.lineComment, tags.blockComment, tags.docComment] },
  { kind: 'type', tags: [tags.typeName, tags.className, tags.namespace] },
  { kind: 'function', tags: [tags.function(tags.variableName), tags.function(tags.propertyName)] },
  { kind: 'property', tags: [tags.propertyName, tags.attributeName, tags.definition(tags.propertyName)] },
  { kind: 'meta', tags: [tags.tagName, tags.meta, tags.annotation] },
];
