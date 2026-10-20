/**
 * 枚举值与展示文案的双向映射。
 */
export class EnumLabelMap {
  private readonly forward: Record<string, string>
  private readonly reverse: Record<string, string>

  constructor(labels: Record<string, string>) {
    this.forward = { ...labels }
    this.reverse = Object.fromEntries(
      Object.entries(labels).map(([key, value]) => [value, key]),
    )
  }

  toLabel(value: string): string | undefined {
    return this.forward[value]
  }

  toValue(label: string, fallback?: string): string | undefined {
    return this.reverse[label] ?? fallback
  }

  hasValue(value: string): boolean {
    return Object.hasOwn(this.forward, value)
  }

  entries(): Array<[string, string]> {
    return Object.entries(this.forward)
  }
}
