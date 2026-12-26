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

/** The user closed a question with Esc or Ctrl+C. */
export class Cancelled extends KoderError {
  constructor() {
    super('Cancelled. Nothing was changed.', 130)
    this.name = 'Cancelled'
  }
}
