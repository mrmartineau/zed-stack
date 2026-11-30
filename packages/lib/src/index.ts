/** Options for `hello`. */
export interface HelloOptions {
  punctuation?: string
}

/** A greeting for `name`. The example export: replace it with the package's own code. */
export function hello(name = 'world', { punctuation = '!' }: HelloOptions = {}): string {
  return `Hello, ${name}${punctuation}`
}
