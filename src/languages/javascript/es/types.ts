/** The explanation of a method. Its code and links come from the English original. */
export interface MethodText {
  what: string
  problem: string
  useWhen: string[]
  avoidWhen: string[]
  returns: string
  mutation: string
  /** What the example does. */
  caption: string
  /** One per alternative, in the same order. Each continues the name of the method. */
  notes: string[]
  gotcha?: string
}
