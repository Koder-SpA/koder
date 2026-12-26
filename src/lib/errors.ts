/** An expected failure: the CLI prints the message without a stack trace. */
export class KoderError extends Error {
  constructor(
    message: string,
    readonly exitCode = 1,
  ) {
    super(message)
    this.name = 'KoderError'
  }
}
