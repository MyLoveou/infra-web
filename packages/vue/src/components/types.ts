export interface FormSection {
  id: string
  label: string
}

export interface ViewSwitchItem<T extends string | number = string> {
  label: string
  value: T
  disabled?: boolean
}
